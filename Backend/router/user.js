let express=require("express");
let router=express.Router();
let usermodel=require("../models/user");
const { register, login, googleLogin } = require("../service/user");

router.post("/register",register);
router.post("/login",login);
router.post("/googlelogin",googleLogin);

module.exports=router;