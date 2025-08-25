import moogoose from 'mongoose';

const userSchema = new moogoose.Schema({
    avataUrl: String,
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    passwordHash: {
        type: String,
        required: true,
    },
    role: {
        type: moogoose.Schema.ObjectId,
        ref: "Role"
    },
    isEmailVerified: {
        type: Boolean,
        default: false,
    },
    lastLogin: {
        type: Date,
        default: Date.now,
    },
    emailVerificationCodeHash: String,
    emailVerificationCodeExpiry: Date,
    playlists: [{
        type: moogoose.Schema.ObjectId,
        ref: "Playlist",
    }],
    hisrory: [{
        type: moogoose.Schema.ObjectId,
        ref: "Song",
    }, {
        timestamps: true,
    }],
    isDeleted: {
        type: Boolean,
        default: false,
    },
    deletedAt: Date,
}, {
    timestamps: true,
});


export default moogoose.model("User", userSchema);