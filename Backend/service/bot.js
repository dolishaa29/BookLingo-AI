import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  console.warn("GEMINI_API_KEY is not set in .env file");
}

const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

export const chat = async (req, res) => {
  try {
    if (!GEMINI_API_KEY) 
    {
      return res.status(400).json({ success: false, message: "GEMINI_API_KEY is not configured" });
    }
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ success: false, message: "Prompt is required" });
    }
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: text,
    });
    res.status(200).json({ success: true, text: response.text });
  } 
   catch (error) 
  {
    console.error("Gemini Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};



export const parsePdf = async (req, res) => {
  try {
    if(!GEMINI_API_KEY) 
    {
      return res.status(400).json({ success: false, message: "GEMINI_API_KEY is not configured" });
    }
    if (!req.file) 
    {
      return res.status(400).json({ success: false, message: "No PDF file uploaded." });
    }
    const { prompt } = req.body;
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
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

    res.status(200).json({ success: true, result: response.text });
  } 
  catch (error) 
  {
    console.error("Gemini PDF Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
