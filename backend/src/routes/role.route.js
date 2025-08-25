import express from 'express';
import RoleController from '../controllers/role.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createRoleSchema, updateRoleSchema } from '../validators/role.validator.js';
import { checkPermission } from '../middlewares/auth.middleware.js';

const router = express.Router();
// GET / roles - by - user
// GET / roles
// POST / roles
// PATCH / roles /: id
// DELETE / roles /: id
router.get("/", checkPermission(["role:read"]), RoleController.getAllRoles);
router.post("/", checkPermission(["role:create"]), validate(createRoleSchema), RoleController.createRole);
router.put("/:id", checkPermission(["role:uptdate"]), validate(updateRoleSchema), RoleController.updateRole);
router.get("/:id", RoleController.getRoleById);

export default router;