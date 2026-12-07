const express = require('express');
const hostRouter = express.Router();
const {getHome, homeResult,hosthome,getedithome,postedithome,postdelethome}=require('../controllers/hostcontroler')

hostRouter.get('/contact-us',getHome)

hostRouter.post("/contact-us", homeResult)

hostRouter.get('/host-home-list',hosthome)
hostRouter.get("/edit-home/:homeid",getedithome)
hostRouter.post("/edit-home",postedithome)
hostRouter.post("/delet-home/:homeid",postdelethome)


exports.hostRouter =  hostRouter

