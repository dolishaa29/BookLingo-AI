import jwt from "jsonwebtoken";
import rec from "../models/user.js";
import bct from "bcryptjs";
import dotenv from "dotenv";
import { OAuth2Client } from "google-auth-library";
dotenv.config();

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const register = async (req, res) => {
  try {
    console.log(req.body);
    let email = req.body.email;
    let password = req.body.password;
    let name = req.body.name;
    let contact = req.body.contact;
    let address = req.body.address;

    let user = await rec.findOne({ email });
    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }
    let hash = await bct.hash(password, 10);
    let newuser = new rec({ email, password: hash, name, contact, address });
    await newuser.save();
    res.status(200).json({ message: "User registered successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const login = async (req, res) => {
  try {
    let email = req.body.email;
    let password = req.body.password;
    let user = await rec.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }
    let ismatch = await bct.compare(password, user.password);
    if (!ismatch) {
      return res.status(400).json({ message: "Invalid password" });
    }
    let token = jwt.sign({ email: user.email }, process.env.JWT_SECRET, { expiresIn: "1d" });
    res.cookie("token", token, { httpOnly: false, sameSite: "lax", maxAge: 24 * 60 * 60 * 1000 });
    res.status(200).json({ message: "User logged in successfully", token });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const googleLogin = async (req, res) => {
  try {
    console.log("hi");
    const { credential } = req.body;
    console.log(credential);
    console.log("GOOGLE_CLIENT_ID:", process.env.GOOGLE_CLIENT_ID);

    if (!credential) {
      return res.status(400).json({ error: "No credential provided" });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    console.log("Payload:", payload);
    const { email, name } = payload;
    let user = await rec.findOne({ email });

    if (!user) {
      user = new rec({ name, email });
      await user.save();
    }

    const token = jwt.sign({ email: user.email }, process.env.JWT_SECRET, { expiresIn: "1d" });

    res.cookie("token", token, { httpOnly: false, sameSite: "lax", maxAge: 24 * 60 * 60 * 1000 });

    return res.status(200).json({ success: true, token, user, msg: "Google login successful" });
  } catch (err) {
    console.log("Google login error:", err);
    return res.status(500).json({ error: "Google login failed", message: err.message });
  }
};
