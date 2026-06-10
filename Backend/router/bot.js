import express from "express";
import multer from "multer";
import { chat, parsePdf, getChats, getChatById } from "../service/bot.js";
import auth from "../middleware/user.js";

const router = express.Router();
const pdfUpload = multer({ storage: multer.memoryStorage() });

router.post("/chat", auth, chat);
router.post("/parse-pdf", auth, pdfUpload.single("pdf"), parsePdf);
router.get("/chats", auth, getChats);
router.get("/chats/:id", auth, getChatById);

export default router;
