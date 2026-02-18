import { param,query,body } from "express-validator";
export const paginationValidator = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("page deve essere un intero >= 1"),
  query("pageSize")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("pageSize deve essere un intero tra 1 e 50")
];