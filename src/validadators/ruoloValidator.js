import { body, param } from "express-validator";

export const createRuoloValidator = [
  body("nome").trim().notEmpty().withMessage("nome è obbligatorio"),
  body("ordine").optional().isInt().withMessage("ordine deve essere un intero"),
];

export const updateRuoloValidator = [
  param("id").isInt().withMessage("id deve essere un intero"),
  body("nome").optional().trim().notEmpty().withMessage("nome non può essere vuoto"),
  body("ordine").optional().isInt().withMessage("ordine deve essere un intero"),
];

export const ruoloIdValidator = [
  param("id").isInt().withMessage("id deve essere un intero"),
];

export const assegnaRuoloAUtenteValidator = [
  param("userId").isInt().withMessage("userId deve essere un intero"),
  body("ruoloId").isInt().withMessage("ruoloId deve essere un intero"),
];

export const disassegnaRuoloDaUtenteValidator = [
  param("userId").isInt().withMessage("userId deve essere un intero"),
  body("ruoloId").isInt().withMessage("ruoloId deve essere un intero"),
];

