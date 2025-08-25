import mongoose from 'mongoose';
import Role from '../models/role.model.js';
import ApiError from '../utils/apiError.util.js';


const RoleController = {
    // Get all roles
    getAllRoles: async (req, res, next) => {
        try {
            const roles = await Role.find();
            return res.status(200).json({
                success: true,
                roles
            });
        } catch (error) {
            console.error("Error fetching roles:", error);
            return next(
                new ApiError(500, "Internal server error")
            );
        }
    },
    // Get a role by ID
    getRoleById: async (req, res, next) => {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return next(
                new ApiError(400, "Invalid Role ID")
            );
        }
        try {
            const role = await Role.findById(id);
            if (!role) {
                return next(
                    new ApiError(404, "Role not found")
                );
            }
            return res.status(200).json({
                success: true,
                role
            });
        } catch (error) {
            console.error("Error fetching role:", error);
            return next(
                new ApiError(500, "Internal server error")
            );
        }
    },
    // Create a new role
    createRole: async (req, res, next) => {
        const { name, permissions } = req.body;
        try {
            const existingRole = await Role.find({ name });
            console.log("Existing Role:", existingRole);
            if (existingRole.length > 0) {
                return res.status(400).json({ message: "Role already exists" });
            }
            const newRole = new Role({ name, permissions });
            await newRole.save();
            return res.status(201).json({
                success: true,
                message: "Role created successfully",
                role: newRole
            });
        } catch (error) {
            console.error("Error creating role:", error);
            return next(
                new ApiError(500, "Internal server error")
            );
        }
    },
    // Update a role
    updateRole: async (req, res, next) => {
        const { id } = req.params;
        const { name, permissions } = req.body;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return next(
                new ApiError(400, "Invalid Role ID")
            );
        }
        try {
            const updatedRole = await Role.findByIdAndUpdate(
                id,
                { name, permissions },
                { new: true }
            );
            if (!updatedRole) {
                return next(
                    new ApiError(404, "Role not found")
                );
            }
            return res.status(200).json({
                success: true,
                message: "Role updated successfully",
                role: updatedRole
            });
        } catch (error) {
            console.error("Error updating role:", error);
            return next(
                new ApiError(500, "Internal server error")
            );
        }
    }
}

export default RoleController;