import { param,query,body } from "express-validator";
import { validatePassword } from "../utility/passwordValidation.js";

export const loginValidator = [
    body("email").isEmail().withMessage("Deve contenere una email"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("password deve avere almeno 6 caratteri")
  ]

export const registerValidator = [
    body("email").isEmail().withMessage("Email non valida"),
    body("password")
      .custom((value) => {
        if (!validatePassword(value)) {
          throw new Error("La password deve avere almeno 10 caratteri, una maiuscola, un numero e un carattere speciale");
        }
        return true;
      }),
    body("name").notEmpty().withMessage("Il nome è obbligatorio"),
    body("surname").optional(),
    body("privacyAccepted").isBoolean().custom(val => val === true).withMessage("Devi accettare la privacy policy"),
    body("policyAccepted").isBoolean().custom(val => val === true).withMessage("Devi accettare i termini di servizio")
]
export const forgotPasswordValidator = [
  body("email").isEmail().withMessage("Email non valida")
]
export const resetPasswordValidator = [
  body("token").notEmpty().withMessage("Token mancante"),
  body("newPassword")
    .custom((value) => {
      if (!validatePassword(value)) {
        throw new Error("La password deve avere almeno 10 caratteri, una maiuscola, un numero e un carattere speciale");
      }
      return true;
    })
]
export const refreshTokenValidator = [
    body("refreshToken").notEmpty().withMessage("Refresh token mancante")
]
