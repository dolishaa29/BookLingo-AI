import mongoose from "mongoose";

const userSchema = mongoose.Schema({
  email: { type: String },
  password: { type: String },
  name: { type: String },
  contact: { type: Number },
  address: { type: String },
}, { timestamps: true });

export default mongoose.model("user", userSchema);
