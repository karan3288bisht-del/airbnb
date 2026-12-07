
const express = require("express");

const {
  home,
  getbilling,
  getbooking,
  getfavoritelist,
  getindex,
  postfavoritelist,
  detail,
  postdeletfevrate,
  postaddtofavourit,
  postbookhome,
} = require("../controllers/storecontroler");

const storeRouter = express.Router();

storeRouter.get("/", home);
storeRouter.get("/booking", getbooking);
storeRouter.get("/billing/:homeId", getbilling);
storeRouter.get("/favoritelist", getfavoritelist);
storeRouter.get("/index", getindex);

storeRouter.post("/favoritelist", postfavoritelist);
storeRouter.post("/book/:homeId", postbookhome);
storeRouter.post("/delet-fevrate/:homeid", postdeletfevrate);

storeRouter.get("/homes/:homeId", detail);
storeRouter.post("/addtofavourit", postaddtofavourit);


module.exports = storeRouter;
