const multer = require("multer");
const path   = require("path");
const fs     = require("fs");

const UPLOAD_DIR = process.env.UPLOAD_DIR || "./uploads";

// Safely create upload directory
try {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
} catch (e) {
  console.warn("Could not create uploads dir:", e.message);
}

const GERBER_EXTS = new Set([".gbr",".ger",".gtl",".gbl",".gts",".gbs",".gto",".gbo",".gm1",".exc",".drl",".ncd"]);
const BOM_EXTS    = new Set([".csv",".xlsx",".xls"]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename:    (_req, file, cb) => {
    const ts   = Date.now();
    const ext  = path.extname(file.originalname).toLowerCase();
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_").replace(ext, "");
    cb(null, safe + "_" + ts + ext);
  },
});

const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (GERBER_EXTS.has(ext) || BOM_EXTS.has(ext)) {
    cb(null, true);
  } else {
    cb(new Error("Unsupported file type: " + ext), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE_MB || "20") * 1024 * 1024,
  },
});

const uploadOrderFiles = upload.fields([
  { name: "gerber", maxCount: 1 },
  { name: "bom",    maxCount: 1 },
]);

const handleUpload = (req, res, next) => {
  uploadOrderFiles(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          success: false,
          message: "File too large. Max size is " + (process.env.MAX_FILE_SIZE_MB || 20) + " MB",
        });
      }
      return res.status(400).json({ success: false, message: err.message });
    }
    return res.status(400).json({ success: false, message: err.message });
  });
};

module.exports = { handleUpload };