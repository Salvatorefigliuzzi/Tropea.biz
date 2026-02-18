import { body, param } from "express-validator";

export const createGruppoValidator = [
  body("nome").trim().notEmpty().withMessage("nome è obbligatorio"),
  body("alias").trim().notEmpty().withMessage("alias è obbligatorio"),
  body("ordine").optional().isInt().withMessage("ordine deve essere un intero"),
  body("icona").optional().isString().withMessage("icona deve essere una stringa"),
];

export const updateGruppoValidator = [
  param("id").isInt().withMessage("id deve essere un intero"),
  body("nome")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("nome non può essere vuoto"),
  body("alias")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("alias non può essere vuoto"),
  body("ordine").optional().isInt().withMessage("ordine deve essere un intero"),
  body("icona").optional().isString().withMessage("icona deve essere una stringa"),
];

export const gruppoIdValidator = [
  param("id").isInt().withMessage("id deve essere un intero"),
];


