const express = require("express");
const {  chat } = require("../service/bot");
const router = express.Router();


router.post("/chat",chat );

module.exports = router;
