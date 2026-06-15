import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ["user", "bot"], required: true },
    text: { type: String, required: true },
    isPdf: { type: Boolean, default: false },
  },
  { _id: false }
);

const chatSchema = new mongoose.Schema(
  {
    user:   { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
    title:  { type: String, required: true },
    summary: { type: String },
    pdfUrl: { type: String },
    messages: [messageSchema],
  },
  { timestamps: true }
);

export default mongoose.model("chat", chatSchema);
