const bodyParser = require("body-parser");
const express = require("express");
const path = require("path");
const rootdir = require("./utils/pathUlt");
const { hostRouter } = require("./routers/hostRouter");
const storerouter = require("./routers/storeRouter");
const { authRouter } = require("./routers/authRouter");
const { default: mongoose } = require("mongoose");
const cookieParser = require("cookie-parser");
const session = require("express-session");
const dns = require("dns");
const multer=require("multer")
const Mongostore = require("connect-mongodb-session")(session);
const DB_PATH =
  "mongodb+srv://karan3288bisht_db_user:bE7Mg8MnF5VTtHs1@cluster0.tvnlcuk.mongodb.net/airbnb?appName=Cluster0";
dns.setServers(["8.8.8.8"]);

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(rootdir, "frontend", "views"));
const randomString=(length)=>{
  const characters = 'abcdefghijklmnopqrstuvwxyz';
  let result = '';
for(let i = 0; i < length; i++) {
  result +=characters.charAt(Math.floor(Math.random() * characters.length));
}  
return result;
}
const storage=multer.diskStorage({
  destination:(req,file,cb)=>{
    cb(null,"uploads/")
  },
  filename:(req,file,cb)=>{
    cb(null,randomString(10)+"-"+file.originalname)
  }

})
const fileFilter=(req,file,cb)=>{
  if(file.mimetype==="image/png" || file.mimetype==="image/jpg" || file.mimetype==="image/jpeg"){
    cb(null,true)
  }else{
    cb(null,false)
  }}
const multerOtion={
storage:storage,
fileFilter:fileFilter,
}


app.use(express.static(path.join(rootdir, "frontend")));

app.use(bodyParser.urlencoded({ extended: false }));
app.use(multer(multerOtion).single("photo"));
app.use("/uploads", express.static(path.join(rootdir, "uploads")))
app.use('/host-home-list/uploads', express.static(path.join(rootdir, "uploads")))
const store = new Mongostore({
  uri: DB_PATH,
  databaseName: "airbnb",
  collection: "sessions",
});
app.use(
  session({
    secret: "knowledge here",
    resave: false,
    saveUninitialized: true,
    store: store,
  }),
);
app.use(cookieParser());
app.use((req, res, next) => {
  req.isLoggedIn = !!req.session.isLoggedIn;
  req.user = req.session.user || null;
  res.locals.isLoggedIn = req.isLoggedIn;
  res.locals.user = req.user;
  next();
});

app.use(authRouter);
app.use("/host-home-list", (req, res, next) => {
  if (!req.isLoggedIn) {
    return res.redirect("/log-in");
  }
  next();
});
app.use(hostRouter);
app.use(storerouter);

app.use((req, res, next) => {
  res.status(404).render("store/404", { pagetitle: "404", isLoggedIn: req.isLoggedIn, user: req.user });
});

const PORT = 5000;

mongoose
  .connect(DB_PATH)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`your site run on ${PORT}`);
    });
  })
  .catch((err) => {
    console.log("error ocurrc during conntection", err);
  });
