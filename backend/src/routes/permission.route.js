import express from 'express';
import PermissionController from '../controllers/permission.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createPermissionSchema, updatePermissionSchema } from '../validators/permission.validator.js';
import { checkPermission } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/", checkPermission(["permission:read"]), PermissionController.getAllPermissions);
router.post("/", checkPermission(["permission:create"]), validate(createPermissionSchema), PermissionController.createPermission);
router.put("/:id", checkPermission(["permission:update"]), validate(updatePermissionSchema), PermissionController.updatePermission);

export default router;