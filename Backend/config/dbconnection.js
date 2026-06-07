import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

const mongoUri = process.env.MONGO_URI;
mongoose.connect(mongoUri);

const booklingo = mongoose.connection;

booklingo.on("connected", () => {
  console.log("Connected to MongoDB successfully");
});

booklingo.on("error", (error) => {
  console.error("Error connecting to MongoDB:", error.message);
});

booklingo.on("disconnected", () => {
  console.log("Disconnected from MongoDB");
});

export default booklingo;
