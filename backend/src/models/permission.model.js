import mongoose from "mongoose";

const permissionSchema = new mongoose.Schema({
    permission: {
        type: String,
        required: true,
        unique: true,
    },
}, {
    timestamps: true,
});


export default mongoose.model('Permission', permissionSchema);