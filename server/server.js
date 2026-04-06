const express = require("express");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());

const PORT = process.env.PORT || 5000;
const UPLOAD_FOLDER = path.join(__dirname, "uploads");

// buat folder kalau belum ada
if (!fs.existsSync(UPLOAD_FOLDER)) {
  fs.mkdirSync(UPLOAD_FOLDER);
}

// konfigurasi upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_FOLDER),
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "_" + file.originalname;
    cb(null, uniqueName);
  }
});

const upload = multer({ storage });

// 🔹 endpoint upload
app.post("/upload", upload.single("image"), (req, res) => {
  res.json({ message: "Upload berhasil" });
});

// 🔹 ambil list gambar
app.get("/images", (req, res) => {
  const files = fs.readdirSync(UPLOAD_FOLDER);

  const images = files
    .filter(f => /\.(jpg|jpeg|png)$/i.test(f))
    .map(f => {
      const fullPath = path.join(UPLOAD_FOLDER, f);
      return {
        url: `${req.protocol}://${req.get("host")}/uploads/${f}`,
        time: fs.statSync(fullPath).mtime.getTime()
      };
    })
    .sort((a, b) => b.time - a.time);

  res.json(images);
});

// serve static
app.use("/uploads", express.static(UPLOAD_FOLDER));

// serve frontend
app.use(express.static(path.join(__dirname, "../client")));

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on ${PORT}`);
});