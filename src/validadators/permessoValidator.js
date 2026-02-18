import { body, param } from "express-validator";

export const createPermessoValidator = [
  body("nome").trim().notEmpty().withMessage("nome è obbligatorio"),
  body("alias").trim().notEmpty().withMessage("alias è obbligatorio"),
];

export const updatePermessoValidator = [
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
];

export const permessoIdValidator = [
  param("id").isInt().withMessage("id deve essere un intero"),
];

export const assegnaPermessoARuoloValidator = [
  param("ruoloId").isInt().withMessage("ruoloId deve essere un intero"),
  body("permessoId").isInt().withMessage("permessoId deve essere un intero"),
];

export const disassegnaPermessoDaRuoloValidator = [
  param("ruoloId").isInt().withMessage("ruoloId deve essere un intero"),
  body("permessoId").isInt().withMessage("permessoId deve essere un intero"),
];
