import express from "express";
import { isAuth } from "../middleware/isAuth.js";
import { validate } from "../middleware/validate.js";
import { paginationValidator } from "../validadators/pageValidator.js";
import { sortingValidator } from "../validadators/sortValidator.js";
import {
  createGruppoValidator,
  updateGruppoValidator,
  gruppoIdValidator,
 
} from "../validadators/gruppoValidator.js";
import {
  getGruppi,
  getGruppoById,
  createGruppo,
  updateGruppo,
  deleteGruppo,

} from "../controllers/gruppoController.js";

import { checkPermission } from "../middleware/checkPermission.js";

const router = express.Router();

router.use(isAuth);

// CRUD Gruppi
router.get("/", checkPermission("gruppi.read"), paginationValidator, sortingValidator, validate, getGruppi);
router.get("/:id", checkPermission("gruppi.read"), gruppoIdValidator, validate, getGruppoById);
router.post("/", checkPermission("gruppi.create"), createGruppoValidator, validate, createGruppo);
router.put("/:id", checkPermission("gruppi.update"), updateGruppoValidator, validate, updateGruppo);
router.delete("/:id", checkPermission("gruppi.delete"), gruppoIdValidator, validate, deleteGruppo);



export default router;
