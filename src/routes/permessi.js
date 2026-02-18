import express from "express";
import { isAuth } from "../middleware/isAuth.js";
import { validate } from "../middleware/validate.js";
import { paginationValidator } from "../validadators/pageValidator.js";
import { sortingValidator } from "../validadators/sortValidator.js";
import {
  createPermessoValidator,
  updatePermessoValidator,
  permessoIdValidator,
  assegnaPermessoARuoloValidator,
  disassegnaPermessoDaRuoloValidator,
} from "../validadators/permessoValidator.js";
import {
  getPermessi,
  getPermessoById,
  createPermesso,
  updatePermesso,
  deletePermesso,
  assegnaPermessoARuolo,
  disassegnaPermessoDaRuolo,
} from "../controllers/permessoController.js";

import { checkPermission } from "../middleware/checkPermission.js";

const router = express.Router();

router.use(isAuth);

// CRUD Permessi
router.get("/", checkPermission("permessi.read"), paginationValidator, sortingValidator, validate, getPermessi);
router.get("/:id", checkPermission("permessi.read"), permessoIdValidator, validate, getPermessoById);
router.post("/", checkPermission("permessi.create"), createPermessoValidator, validate, createPermesso);
router.put("/:id", checkPermission("permessi.update"), updatePermessoValidator, validate, updatePermesso);
router.delete("/:id", checkPermission("permessi.delete"), permessoIdValidator, validate, deletePermesso);

// Assegnazione/Disassegnazione Permessi a Ruoli
router.post(
  "/:ruoloId/assegna",
  checkPermission("ruoli.assign"), // Assumiamo che assegnare un permesso a un ruolo faccia parte della gestione ruoli/permessi
  assegnaPermessoARuoloValidator,
  validate,
  assegnaPermessoARuolo
);
router.post(
  "/:ruoloId/disassegna",
  checkPermission("ruoli.unassign"),
  disassegnaPermessoDaRuoloValidator,
  validate,
  disassegnaPermessoDaRuolo
);

export default router;
