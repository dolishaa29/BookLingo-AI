import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import Chat from "../models/chat.js";
import { uploadBuffer } from "../config/cloudinary.js";
dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  console.warn("GEMINI_API_KEY is not set in .env file");
}

const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

export const chat = async (req, res) => {
  try {
    if (!GEMINI_API_KEY) {
      return res.status(400).json({ success: false, message: "GEMINI_API_KEY is not configured" });
    }
    const { text, chatId } = req.body;
    if (!text) {
      return res.status(400).json({ success: false, message: "Prompt is required" });
    }
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: text,
    });

    const responseText = response.text;

    if (chatId && req.user) {
      await Chat.findOneAndUpdate(
        { _id: chatId, user: req.user._id },
        {
          $push: {
            messages: {
              $each: [
                { role: "user", text },
                { role: "bot", text: responseText },
              ],
            },
          },
        }
      );
    }

    res.status(200).json({ success: true, text: responseText });
  } catch (error) {
    console.error("Gemini Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const parsePdf = async (req, res) => {
  try {
    if (!GEMINI_API_KEY) {
      return res.status(400).json({ success: false, message: "GEMINI_API_KEY is not configured" });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No PDF file uploaded." });
    }
    const { prompt } = req.body;
    const title = req.file.originalname || "Untitled PDF";

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          inlineData: {
            data: req.file.buffer.toString("base64"),
            mimeType: "application/pdf",
          },
        },
        prompt || "Extract and comprehensively summarize the main points of this document.",
      ],
    });

    const summary = response.text;

    // Upload PDF to Cloudinary (non-blocking — failure doesn't break the flow)
    let pdfUrl;
    try {
      const uploaded = await uploadBuffer(req.file.buffer, {
        public_id: `${req.user._id}_${Date.now()}`,
        use_filename: false,
      });
      pdfUrl = uploaded.secure_url;
    } catch (uploadErr) {
      console.error("Cloudinary upload failed:", uploadErr.message);
    }

    const newChat = await Chat.create({
      user: req.user._id,
      title,
      summary,
      pdfUrl,
      messages: [
        { role: "user", text: title, isPdf: true },
        { role: "bot", text: summary },
      ],
    });

    res.status(200).json({ success: true, result: summary, chatId: newChat._id, title, pdfUrl });
  } catch (error) {
    console.error("Gemini PDF Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getChats = async (req, res) => {
  try {
    const chats = await Chat.find({ user: req.user._id })
      .select("title summary createdAt")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, chats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getChatById = async (req, res) => {
  try {
    const chatDoc = await Chat.findOne({ _id: req.params.id, user: req.user._id });
    if (!chatDoc) return res.status(404).json({ success: false, message: "Chat not found" });
    res.status(200).json({ success: true, chat: chatDoc });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
