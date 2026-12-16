const multer = require("multer");
const fs = require("fs");
const path = require("path");

// Use memory storage so uploads work on read-only/ephemeral serverless environments like Vercel.
const storage = multer.memoryStorage();

const upload = multer({
    storage,
    limits: { fileSize: 4 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (file.mimetype && file.mimetype.startsWith("image/")) {
            cb(null, true);
        } else {
            cb(new Error("Only image files are allowed"));
        }
    }
});

upload.fileToDataUrl = (file) => {
    if (!file || !file.buffer) return null;
    const mimeType = file.mimetype || "image/png";
    return `data:${mimeType};base64,${file.buffer.toString("base64")}`;
};

upload.getImageUrl = (req, imagePath) => {
    if (!imagePath) return null;
    if (/^(https?:\/\/|data:image\/)/i.test(imagePath)) return imagePath;
    const normalizedPath = imagePath.replace(/\\/g, "/").replace(/^\/+/, "");
    const segments = normalizedPath.split("/");
    const allowedFolders = ["uploads", "itemsproducts"];
    const folder = allowedFolders.includes(segments[0]) ? segments.shift() : "uploads";
    const relativePath = segments.join("/");
    const assetRoot = path.resolve(__dirname, "..", folder);
    const assetPath = path.resolve(assetRoot, relativePath);
    const pathFromRoot = path.relative(assetRoot, assetPath);

    if (!relativePath || pathFromRoot.startsWith("..") || path.isAbsolute(pathFromRoot)) return null;
    if (!fs.existsSync(assetPath) || !fs.statSync(assetPath).isFile()) return null;

    return `${req.protocol}://${req.get("host")}/${folder}/${relativePath}`;
};

module.exports = upload;
