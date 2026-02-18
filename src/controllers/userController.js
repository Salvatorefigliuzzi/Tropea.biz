//definisco le rotte necessarie e principali da realizzare
//getALL
import { User, Ruolo, Permesso, Gruppo, RuoloUtente } from "../models/index.js";
import { HttpError } from "../utility/httpError.js";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { sendEmail } from "../emails/emailService.js";
import { getPagination } from "../utility/pagination.js";
import { getSorting } from "../utility/sorting.js";
import { Op } from "sequelize";

export const getUsers = async (req, res, next) => {
  try {
    const { page, pageSize, limit, offset } = getPagination(req);
    const { order } = getSorting(req);
    const { search } = req.query;

    // Recupero il livello (ordine minimo) dell'utente corrente
    const currentUser = await User.findByPk(req.currentUser.id, {
      include: [{ model: Ruolo, as: "ruoli" }],
    });

    let myMinOrder = Number.MAX_SAFE_INTEGER;
    if (currentUser && currentUser.ruoli) {
      currentUser.ruoli.forEach((r) => {
        if (r.ordine < myMinOrder) myMinOrder = r.ordine;
      });
    }

    // Identifico gli utenti che hanno almeno un ruolo con ordine < myMinOrder
    // Questi utenti sono "superiori" e non devono essere restituiti.
    let forbiddenIds = [];
    if (myMinOrder !== Number.MAX_SAFE_INTEGER) {
      const forbiddenRoleUsers = await RuoloUtente.findAll({
        include: [
          {
            model: Ruolo,
            as: "ruolo",
            where: { ordine: { [Op.lt]: myMinOrder } },
            attributes: [],
          },
        ],
        attributes: ["userId"],
        raw: true,
      });
      forbiddenIds = forbiddenRoleUsers.map((u) => u.userId);
    } else {
        // Se io non ho ruoli (ordine infinito), chiunque abbia un ruolo ha ordine < infinito.
        // Quindi devo escludere tutti quelli che hanno un ruolo.
        const allRoleUsers = await RuoloUtente.findAll({
            attributes: ["userId"],
            raw: true
        });
        forbiddenIds = allRoleUsers.map(u => u.userId);
    }

    const where = {};
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { surname: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
      ];
    }

    if (forbiddenIds.length > 0) {
      where.id = { [Op.notIn]: forbiddenIds };
    }

    const { count, rows } = await User.findAndCountAll({
      where,
      limit,
      offset,
      order,
    });

    const totalPages = Math.ceil(count / pageSize);

    res.status(200).json({
      pagination: {
        page,
        pageSize,
        totalItems: count,
        totalPages,
        data: rows,
      },
    });
  } catch (err) {
    next(err);
  }
};

//getById
//per didattica passo param come id voi in body
export const getById = async (req, res, next) => {
  try {
   

    const user = await User.findByPk(req.params.id, {
      include: [
        {
          model: Ruolo,
          as: "ruoli",
        },
      ],
    });
    if (!user) {
      throw new HttpError("user non found", 400);
    }
    res.status(200).json({
      user,
    });
  } catch (err) {
    next(err);
  }
};
//create
export const create = async (req, res, next) => {
  try {
    const user = await User.findOne({ where: { email: req.body.email } });
    if (user) {
      throw new HttpError("Email già in uso", 409);
    }
    const { email, password, name, surname, privacyAccepted, policyAccepted } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);
    const confirmationToken = crypto.randomBytes(32).toString("hex");
    const confirmationTokenExpires = Date.now() + 3600000; // 1 ora

    const insertUser = await User.create({
      email,
      password: hashedPassword,
      name,
      surname,
      isVerified: false,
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
        //TODO per raffaele: vedi se ti piace cosi con host oppure usando le variabili dell env ${process.env.API_URL_SITO}reset-password?token=${resetToken}
        confirmationUrl: `${req.protocol}://${req.get('host')}/api/auth/confirm-email?token=${confirmationToken}`,
      }
    );

    delete insertUser.dataValues.password;
    res.status(201).json(insertUser);
  } catch (err) {
    next(err);
  }
};

//update

export const update = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      throw new HttpError("user non found", 404);
    }
    const { name, surname, password, privacyAccepted, policyAccepted, active } = req.body;
    /* const dataToUpdate = {}; */

    if (name !== undefined) {
      user.name = name;
    }
    if (surname !== undefined) {
      user.surname = surname;
    }
    if (active !== undefined) {
      user.active = active;
    }
    if (privacyAccepted !== undefined && privacyAccepted) {
      user.privacyAcceptedAt = new Date();
    }
    if (policyAccepted !== undefined && policyAccepted) {
      user.policyAcceptedAt = new Date();
    }

    if (password !== undefined) {
      user.password = await bcrypt.hash(password, 10);
    }
    // opzionale: se non arriva niente, errore
    /* if (Object.keys(dataToUpdate).length === 0) {
      throw new HttpError("Nothing to update", 400);
    } */

   await user.save();

    delete user.dataValues.password;
    res.status(201).json({ user: user });
  } catch (err) {
    next(err);
  }
};

// getMe
export const getMe = async (req, res, next) => {
  try {
    const user = await User.scope("withPassword").findOne({
      where: { id: req.userId },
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
      throw new HttpError("Utente non trovato", 404);
    }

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
      message: "Profile retrieved successfully",
      user,
      permissions,
      permissionsList: permissions.map((p) => p.nome),
      groups,
    });
  } catch (err) {
    next(err);
  }
};

// updateMe
export const updateMe = async (req, res, next) => {
  try {
    const user = req.currentUser;
    const { name, surname, password, privacyAccepted, policyAccepted } = req.body;

    if (name !== undefined) {
      user.name = name;
    }
    if (surname !== undefined) {
      user.surname = surname;
    }
    if (privacyAccepted !== undefined && privacyAccepted) {
      user.privacyAcceptedAt = new Date();
    }
    if (policyAccepted !== undefined && policyAccepted) {
      user.policyAcceptedAt = new Date();
    }

    if (password !== undefined) {
      user.password = await bcrypt.hash(password, 10);
    }

    await user.save();

    const userResponse = user.toJSON();
    delete userResponse.password;

    res.status(200).json({ user: userResponse });
  } catch (err) {
    next(err);
  }
};

//delete
export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      throw new HttpError("user non found", 404);
    }

    await user.destroy();
    res.status(201).json({ message: "Utente elimato con successo" });
  } catch (err) {
    next(err);
  }
};
//faccio la firma dei metodi e poi le provo con talent, postamna
