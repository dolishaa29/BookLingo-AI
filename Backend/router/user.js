import express from "express";
import { register, login, googleLogin } from "../service/user.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/googleLogin", googleLogin);

export default router;
