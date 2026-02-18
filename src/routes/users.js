import express from "express";
import {
  create,
  deleteUser,
  getById,
  getMe,
  getUsers,
  update,
  updateMe,
} from "../controllers/userController.js";
import { validate } from "../middleware/validate.js";
import { param, body } from "express-validator";
import {
  createUserValidator,
  updateMeValidator,
  updateUserValidator,
  userIdParamValidator,
} from "../validadators/userValidator.js";
import { paginationValidator } from "../validadators/pageValidator.js";
import { sortingValidator } from "../validadators/sortValidator.js";
import { isAuth } from "../middleware/isAuth.js";
import { checkPermission } from "../middleware/checkPermission.js";

const router = express.Router();

router.get("/me", isAuth, checkPermission("users.me.read"), getMe);
router.put("/me", isAuth, checkPermission("users.me.update"), updateMeValidator, validate, updateMe);

router.get("/",isAuth , checkPermission("users.read"), paginationValidator, sortingValidator, validate, getUsers);

router.get(
  "/:id",
isAuth ,
checkPermission("users.read"),
  userIdParamValidator,
  validate,
  getById
);

router.post("/",isAuth , checkPermission("users.create"), createUserValidator, validate, create);
router.put("/:id",isAuth , checkPermission("users.update"), updateUserValidator, validate, update);
router.delete("/:id",isAuth , checkPermission("users.delete"), userIdParamValidator, validate, deleteUser);

export default router;
