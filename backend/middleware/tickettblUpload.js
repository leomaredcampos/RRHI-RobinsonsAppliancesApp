// backend/middleware/tickettblUpload.js
import multer from "multer";

const tickettblUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

export default tickettblUpload;