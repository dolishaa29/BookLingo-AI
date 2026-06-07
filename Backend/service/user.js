let jwt=require("jsonwebtoken");
let rec=require("../models/user");
let bct=require("bcryptjs");
require("dotenv").config();
const { OAuth2Client } = require("google-auth-library");
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);


exports.register=async(req,res)=>{
    try{
        console.log(req.body);
        let email=req.body.email;
        let password=req.body.password;
        let name=req.body.name;
        let contact=req.body.contact;
        let address=req.body.address;

        let user=await rec.findOne({email:email});
        if(user){
            return res.status(400).json({message:"User already exists"});
        }
        let hash=await bct.hash(password,10);
        let newuser=new rec({
            email:email,
            password:hash,
            name:name,
            contact:contact,
            address:address
        });
        await newuser.save();
        res.status(200).json({message:"User registered successfully"});
    }
    catch(err){
        res.status(500).json({message:err.message});
    }
}

exports.login=async(req,res)=>{
    try{
        let email=req.body.email;
        let password=req.body.password;
        let user=await rec.findOne({email:email});
        if(!user){
            return res.status(400).json({message:"User not found"});
        }
        let ismatch=await bct.compare(password,user.password);
        if(!ismatch){
            return res.status(400).json({message:"Invalid password"});
        }
        let token=jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:"1d"});
        res.status(200).json({message:"User logged in successfully",token:token});
    }
    catch(err){
        res.status(500).json({message:err.message});
    }
}


exports.googleLogin = async (req, res) => {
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
    const { email, name} = payload;
    let user = await rec.findOne({ email });

    if (!user) {
      user = new rec({ name, email });
      await user.save();
    }

    const token = jwt.sign({ token: user.email }, process.env.JWT_SECRET, { expiresIn: "1h" });

    res.cookie("token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
    });

    return res.status(200).json({ success: true, token, user, msg: "Google login successful" });

  } catch (err) {
    console.log("Google login error:", err);
    return res.status(500).json({ error: "Google login failed", message: err.message });
  }
};