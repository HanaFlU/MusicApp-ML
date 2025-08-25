import mongoose from "mongoose";
import Permission from "../src/models/permission.model.js";

const MONGO_URI = process.env.MONGO_URI;
const permissions = [
    // Nhóm 1
    "comment:read",
    "comment:delete",
    "comment:update:self",
    "follow:read",
    "song:read",
    "artist:read",
    "notification:read:self",
    "notification:update:self",

    // Nhóm 2
    "song:create",
    "song:update:self",
    "song:delete:self",
    "album:create",
    "album:update:self",
    "album:delete:self",
    "artist:update:self",
    "comment:read",
    "comment:delete:self",
    "notification:read:self",
    "notification:update:self",

    // Nhóm 3
    "song:read",
    "artist:read",
    "album:read",
    "playlist:create",
    "playlist:update:self",
    "playlist:delete:self",
    "favorite:create",
    "favorite:delete",
    "favorite:read:self",
    "history:read:self",
    "history:create",
    "history:delete:self",
    "follow:create",
    "follow:delete",
    "follow:read",
    "comment:create",
    "comment:update:self",
    "comment:delete:self",
    "notification:read:self",
    "notification:update:self",

    // Nhóm 4
    "user:read:self",
    "user:update:self",
    "user:delete:self",
    "user:read",
    "song:update",
    "song:delete",
    "artist:create",
    "artist:update",
    "artist:delete",
    'album:update',
    "album:delete",
    "admin:stats:read",
    "admin:uploads:read",
    "admin:uploads:create",
    "role:read",
    "role:create",
    "role:update",
    "role:delete",
    "permission:read",
    "permission:create",
];

async function seedPermissions() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("Connected to MongoDB ✅");

        // Xoá hết permission cũ
        await Permission.deleteMany({});

        // Loại bỏ duplicate trước khi insert
        const uniquePermissions = [...new Set(permissions)];

        const docs = uniquePermissions.map(p => ({
            permission: p
        }));

        await Permission.insertMany(docs);

        console.log(`Seeded ${docs.length} permissions ✅`);
        process.exit(0);
    } catch (err) {
        console.error("Error seeding permissions ❌", err);
        process.exit(1);
    }
}



seedPermissions();
