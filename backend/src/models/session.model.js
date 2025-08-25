import mongoose from 'mongoose';
import moogoose from 'mongoose';

const sessionSchema = new moogoose.Schema({
    userId: {
        type: mongoose.Schema.ObjectId,
        ref: "User",
        idnex: true
    },
    jti: { // refresh token id
        type: String,
        unique: true,
        index: true
    },
    familyId: { // chain of token id
        type: String,
        idnex: true
    },
    refreshTokenHash: {
        type: String,
        required: true,
    },
    replacedBy: { // new jti
        type: String,
        default: null
    },
    revokedAt: {
        type: Date,
        default: null
    },
    usedAt: {
        type: Date,
        default: null
    },
    userAgent: String,
    ip: String,
}, {
    timestamps: true,
});

export default moogoose.model("Session", sessionSchema);