import express from "express";
import { isAuth } from "../middleware/isAuth.js";
import { validate } from "../middleware/validate.js";
import { paginationValidator } from "../validadators/pageValidator.js";
import { sortingValidator } from "../validadators/sortValidator.js";
import {
  createRuoloValidator,
  updateRuoloValidator,
  ruoloIdValidator,
  assegnaRuoloAUtenteValidator,
  disassegnaRuoloDaUtenteValidator,
} from "../validadators/ruoloValidator.js";
import {
  getRuoli,
  getRuoloById,
  createRuolo,
  updateRuolo,
  deleteRuolo,
  assegnaRuoloAUtente,
  disassegnaRuoloDaUtente,
} from "../controllers/ruoloController.js";

import { checkPermission } from "../middleware/checkPermission.js";

const router = express.Router();

router.use(isAuth);

router.get("/", checkPermission("ruoli.read"), paginationValidator, sortingValidator, validate, getRuoli);
router.get("/:id", checkPermission("ruoli.read"), ruoloIdValidator, validate, getRuoloById);
router.post("/", checkPermission("ruoli.create"), createRuoloValidator, validate, createRuolo);
router.put("/:id", checkPermission("ruoli.update"), updateRuoloValidator, validate, updateRuolo);
router.delete("/:id", checkPermission("ruoli.delete"), ruoloIdValidator, validate, deleteRuolo);

router.post("/:userId/assegna", checkPermission("ruoli.assign"), assegnaRuoloAUtenteValidator, validate, assegnaRuoloAUtente);
router.post(
  "/:userId/disassegna",
  checkPermission("ruoli.unassign"),
  disassegnaRuoloDaUtenteValidator,
  validate,
  disassegnaRuoloDaUtente
);



export default router;

