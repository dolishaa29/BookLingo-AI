import User from "../models/user.js";
import jwt from "jsonwebtoken";

async function auth(req, res, next) {
  try {
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1];

    if (token != undefined && token != "") {
      const data = jwt.verify(token, process.env.JWT_SECRET);
      let user = await User.findOne({ email: data.email });

      if (!user) return res.status(403).json({ msg: "user not found" });
      else {
        req.user = user;
        next();
      }
    } else {
      return res.status(401).json({ msg: "Please Login First" });
    }
  } catch (err) {
    res.status(500).json({ error: "Internal Server Error", message: err.message });
  }
}

export default auth;
