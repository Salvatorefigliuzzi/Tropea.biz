import jwt from "jsonwebtoken";
import { HttpError } from "../utility/httpError.js";
import { User } from "../models/index.js";

export const isAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      throw new HttpError("Missing Authorization header", 401);
    }
    const [type, token] = authHeader.split(" ");

    if (type !== "Bearer" || !token) {
      throw new HttpError("Invalid authorization format", 401);
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded || !decoded.userId) {
      throw new HttpError("Invalid token payload", 401);
    }
    req.userId = decoded.userId;

    const user = await User.findByPk(decoded.userId);
    if (!user) {
      throw new HttpError("User not found", 401);
    }

    if (!user.active) {
      throw new HttpError("Account disabilitato. Contatta l'amministratore.", 403);
    }

    req.currentUser = user;
    next();
  } catch (err) {
    next(new HttpError("Unauthorized", 401));
  }
};
