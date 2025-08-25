import mongoose from 'mongoose';
import Permmission from '../models/permission.model.js';
import ApiError from '../utils/apiError.util.js';

const PermissionController = {
    // Get all permissions 
    getAllPermissions: async (req, res, next) => {
        try {
            const permissions = await Permmission.find();
            const permissionsIds = permissions.map(permission => {
                return permission._id;
            });
            return res.status(200).json({
                success: true,
                permissions
            });
        } catch (error) {
            console.error("Error fetching permissions:", error);
            return next(
                new ApiError(500, "Internal server error")
            );
        }
    },

    // Create a new permission
    createPermission: async (req, res, next) => {
        const { permission } = req.body;
        try {
            const existingPermission = await Permmission.findOne({ permission });
            if (existingPermission) {
                return res.status(400).json({ message: "Permission already exists" });
            }
            const newPermission = new Permmission({ permission });
            await newPermission.save();
            return res.status(201).json({
                success: true,
                message: "Permission created successfully",
                permission: newPermission
            });
        } catch (error) {
            console.error("Error creating permission:", error);
            return next(
                new ApiError(500, "Internal server error")
            );
        }
    },

    // Update a permission
    updatePermission: async (req, res) => {
        const { id } = req.params;
        const { permission } = req.body;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return next(
                new ApiError(400, "Invalid Permission ID")
            );
        }
        try {
            const updatedPermission = await Permmission.findByIdAndUpdate(id, { permission }, { new: true });
            if (!updatedPermission) {
                return next(
                    new ApiError(404, "Permission not found")
                );
            }
            return res.status(200).json({
                success: true,
                message: "Permission updated successfully",
                permission: updatedPermission
            });
        } catch (error) {
            console.error("Error updating permission:", error);
            return next(
                new ApiError(500, "Internal server error")
            );
        }
    }
}

export default PermissionController;