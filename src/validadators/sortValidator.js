import { query } from "express-validator";

export const sortingValidator = [
  query("sortBy")
    .optional()
    .isString()
    .trim()
    .withMessage("sortBy deve essere una stringa"),
  query("sortOrder")
    .optional()
    .isIn(["ASC", "DESC", "asc", "desc"])
    .withMessage("sortOrder deve essere ASC o DESC"),
];
