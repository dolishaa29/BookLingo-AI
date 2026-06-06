let express=require("express");
let router=express.Router();
let usermodel=require("../models/user");


router.post("/register");
router.post("/login");
router.post("/googlelogin");

module.exports=router;