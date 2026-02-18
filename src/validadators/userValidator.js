import { param, query, body } from "express-validator";
import { validatePassword } from "../utility/passwordValidation.js";

export const createUserValidator = [
  body("email").isEmail().withMessage("Deve contenere una email"),
  body("password")
    .custom((value) => {
      if (!validatePassword(value)) {
        throw new Error("La password deve avere almeno 10 caratteri, una maiuscola, un numero e un carattere speciale");
      }
      return true;
    }),
  body("name")
    .trim()
    .isLength({ min: 2 })
    .withMessage("Il nome deve avere almeno 2 caratteri"),
  body("surname")
    .trim()
    .isLength({ min: 2 })
    .withMessage("surname must be at least 2 characters"),
  body("privacyAccepted")
    .isBoolean()
    .custom((value) => value === true)
    .withMessage("Devi accettare la privacy policy"),
  body("policyAccepted")
    .isBoolean()
    .custom((value) => value === true)
    .withMessage("Devi accettare i termini e condizioni"),
];

export const userIdParamValidator = [
  param("id").isInt().withMessage("id deve essere un intero")
];

export const updateUserValidator = [
  param("id").isInt().withMessage("id deve essere un intero"),
  body("password")
    .optional()
    .custom((value) => {
      if (!validatePassword(value)) {
        throw new Error("La password deve avere almeno 10 caratteri, una maiuscola, un numero e un carattere speciale");
      }
      return true;
    }),
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage("name deve avere almeno 2 caratteri"),
  body("surname")
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage("surname deve avere almeno 2 caratteri"),
  body("active")
    .optional()
    .isBoolean()
    .withMessage("active deve essere un booleano")
];

export const updateMeValidator = [
  body("password")
    .optional()
    .custom((value) => {
      if (!validatePassword(value)) {
        throw new Error("La password deve avere almeno 10 caratteri, una maiuscola, un numero e un carattere speciale");
      }
      return true;
    }),
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage("name deve avere almeno 2 caratteri"),
  body("surname")
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage("surname deve avere almeno 2 caratteri")
];

export const deleteUserValidator = [
  param("id").isInt().withMessage("id deve essere un intero")
];
