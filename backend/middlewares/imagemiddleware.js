const multer = require("multer");
const fs = require("fs");
const path = require("path");

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = process.env.VERCEL
            ? path.join("/tmp", "uploads")
            : path.join(__dirname, "..", "uploads");
        fs.mkdirSync(uploadDir, { recursive: true });
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const upload = multer({ storage });

upload.getImageUrl = (req, imagePath) => {
    if (!imagePath) return null;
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
