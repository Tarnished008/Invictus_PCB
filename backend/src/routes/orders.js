const express = require("express");
const router = express.Router();
const multer = require("multer");
const pool = require("../db");

const storage = multer.diskStorage({
  destination: "./uploads",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });

router.post("/upload", upload.fields([
  { name: "gerber", maxCount: 1 },
  { name: "bom", maxCount: 1 }
]), async (req, res) => {
  try {
    const { notes } = req.body;

    const gerberPath = req.files["gerber"][0].filename;
    const bomPath = req.files["bom"][0].filename;

    const result = await pool.query(
      "INSERT INTO orders (notes, gerber_file, bom_file) VALUES ($1, $2, $3) RETURNING *",
      [notes, gerberPath, bomPath]
    );

    res.json({
      message: "Order uploaded successfully",
      order: result.rows[0]
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Upload failed" });
  }
});

module.exports = router;
