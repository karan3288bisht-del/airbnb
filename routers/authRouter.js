const express = require('express');
const authRouter = express.Router();
const {getlogin,postlogin,postlogout,getsignup,postsignup}=require('../controllers/authControler')
authRouter.get("/log-in",getlogin)
authRouter.post("/log-in",postlogin)
authRouter.post("/logout",postlogout)
authRouter.get("/sign-up",getsignup)
authRouter.post("/sign-up",postsignup)
exports.authRouter = authRouter;

