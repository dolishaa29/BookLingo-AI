import express from "express";
import multer from "multer";
import { chat, parsePdf } from "../service/bot.js";
import upload from "../middleware/multer.js";

const router = express.Router();
const pdfUpload = multer({ storage: multer.memoryStorage() });

router.post("/chat", chat);
router.post("/parse-pdf", pdfUpload.single("pdf"), parsePdf);

export default router;
