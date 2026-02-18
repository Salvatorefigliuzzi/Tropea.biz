import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import crypto from "crypto";

import { User, Ruolo, Permesso, Gruppo } from "../models/index.js";
import { HttpError } from "../utility/httpError.js";
import { sendEmail } from "../emails/emailService.js";

//login

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.scope("withPassword").findOne({
      where: { email: email },
      include: [
        {
          model: Ruolo,
          as: "ruoli",
          include: [
            {
              model: Permesso,
              as: "permessi",
              include: [
                {
                  model: Gruppo,
                  as: "gruppo",
                },
              ],
            },
          ],
        },
      ],
    });

    if (!user) {
      throw new HttpError("Utente non trovato");
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      throw new HttpError("Password errata", 401);
    }

    if (!user.isVerified) {
      throw new HttpError("Account non verificato. Controlla la tua email.", 403);
    }

    if (!user.active) {
      throw new HttpError("Account disabilitato. Contatta l'amministratore.", 403);
    }

    if (!user.ruoli || user.ruoli.length === 0) {
      throw new HttpError("Accesso negato. Nessun ruolo assegnato.", 403);
    }

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "1h",
    });

    const refreshToken = jwt.sign(
      { userId: user.id },
      process.env.JWT_REFRESH_SECRET,
      {
        expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
      }
    );

    user.refreshToken = refreshToken;
    await user.save();

    // Extract unique permissions and groups
    const permissionsMap = new Map();
    const groupsMap = new Map();

    if (user.ruoli) {
      user.ruoli.forEach((ruolo) => {
        if (ruolo.permessi) {
          ruolo.permessi.forEach((permesso) => {
            permissionsMap.set(permesso.id, permesso);
            if (permesso.gruppo) {
              groupsMap.set(permesso.gruppo.id, permesso.gruppo);
            }
          });
        }
      });
    }
    const permissions = Array.from(permissionsMap.values());
    const groups = Array.from(groupsMap.values());

    delete user.dataValues.password;
    delete user.dataValues.refreshToken;
    
    res.status(200).json({
      message: "Login successful",
      token,
      refreshToken,
      user,
      permissions,
      permissionsList: permissions.map((p) => p.nome),
      groups,
    });
  } catch (err) {
    next(err);
  }
};



export const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      throw new HttpError("Refresh Token richiesto", 401);
    }

    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch (err) {
      throw new HttpError("Refresh Token non valido o scaduto", 403);
    }

    const user = await User.findByPk(decoded.userId);
    if (!user || user.refreshToken !== refreshToken) {
      throw new HttpError("Refresh Token non valido", 403);
    }

    const newToken = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "1h",
    });

    res.status(200).json({
      message: "Token aggiornato",
      token: newToken,
      refreshToken,
    });
  } catch (err) {
    next(err);
  }
};

export const logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) {
      const user = await User.findOne({ where: { refreshToken } });
      if (user) {
        user.refreshToken = null;
        await user.save();
      }
    }
    res.status(200).json({ message: "Logout effettuato" });
  } catch (err) {
    next(err);
  }
};

export const register = async (req, res, next) => {
  try {
    const { email, password, name, surname } = req.body;
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      throw new HttpError("Email già in uso", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const confirmationToken = crypto.randomBytes(32).toString("hex");
    const confirmationTokenExpires = Date.now() + 3600000; // 1 ora

    const user = await User.create({
      email,
      password: hashedPassword,
      name,
      surname,
      confirmationToken,
      confirmationTokenExpires,
      privacyAcceptedAt: new Date(),
      policyAcceptedAt: new Date(),
    });

    await sendEmail(
      email,
      "Conferma registrazione",
      "confirmation", // nome del template
      {
        name,
        confirmationUrl: `${req.protocol}://${req.get('host')}/api/auth/confirm-email?token=${confirmationToken}`,
      }
    );

    res.status(201).json({
      message:
        "Utente registrato. Controlla la tua email per confermare l'account.",
    });
  } catch (err) {
    next(err);
  }
};

export const confirmEmail = async (req, res, next) => {
  try {
    const { token } = req.query;
    const loginUrl = `${process.env.API_URL_SITO}`;

    if (!token) {
       return res.render('error', { 
         message: "Token di conferma mancante.",
         loginUrl 
       });
    }

    const user = await User.findOne({
      where: {
        confirmationToken: token,
      },
    });

    if (!user) {
        return res.render('error', { 
          message: "Link non valido o scaduto. L'account potrebbe essere già stato confermato.",
          loginUrl 
        });
    }

    if(user.confirmationTokenExpires < Date.now()) {
        return res.render('error', { 
          message: "Il link di conferma è scaduto. Richiedi una nuova email di conferma.",
          loginUrl 
        });
    }

    user.isVerified = true;
    user.confirmationToken = null;
    user.confirmationTokenExpires = null;
    await user.save();

    await sendEmail(
        user.email,
        "Il tuo account è stato confermato",
        "confirmed",
        {
            name: user.name,
            loginUrl: `${process.env.API_URL_SITO}login`
        }
    );

    return res.render('accountConfirmed', {
       user: { nome: user.name, cognome: user.surname, email: user.email },
       message: 'Account confermato. Ora puoi effettuare il login!'
    });
  } catch (err) {
    next(err);
  }
};

export const forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ where: { email } });
        if (!user) {
            throw new HttpError("Utente non trovato", 404);
        }

        const resetToken = crypto.randomBytes(32).toString("hex");
        const resetTokenExpires = Date.now() + 3600000; // 1 ora

        user.resetToken = resetToken;
        user.resetTokenExpires = resetTokenExpires;
        await user.save();

        await sendEmail(
            email,
            "Reset Password",
            "reset-password",
            {
                name: user.name,
                resetUrl: `${process.env.API_URL_SITO}reset-password?token=${resetToken}`
            }
        );

        res.status(200).json({ message: "Email di reset inviata." });
    } catch (err) {
        next(err);
    }
};

export const resetPassword = async (req, res, next) => {
    try {
        const { token, newPassword } = req.body;
        const user = await User.findOne({
            where: {
                resetToken: token,
            }
        });

        if (!user) {
            throw new HttpError("Token non valido", 400);
        }

        if(user.resetTokenExpires < Date.now()) {
            throw new HttpError("Token scaduto", 400);
        }

        const hashedPassword = await bcrypt.hash(newPassword, 12);
        user.password = hashedPassword;
        user.resetToken = null;
        user.resetTokenExpires = null;
        await user.save();

        await sendEmail(
            user.email,
            "Password Aggiornata",
            "reset-confirmed",
            {
                name: user.name,
                loginUrl: `${process.env.API_URL_SITO}login`
            }
        );

        res.status(200).json({ message: "Password aggiornata con successo." });
    } catch (err) {
        next(err);
    }
};

export const verifyResetToken = async (req, res, next) => {
    try {
        const { token } = req.query;
        if (!token) {
             throw new HttpError("Token mancante", 400);
        }

        const user = await User.findOne({
            where: {
                resetToken: token,
            }
        });

        if (!user) {
            throw new HttpError("Link non valido o scaduto", 400);
        }

        if(user.resetTokenExpires < Date.now()) {
            throw new HttpError("Link scaduto", 400);
        }

        res.status(200).json({ message: "Token valido", valid: true });
    } catch (err) {
        next(err);
    }
};
