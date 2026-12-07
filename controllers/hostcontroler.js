const Home = require("../models/home");
const fs = require("fs");

exports.getHome = (req, res, next) => {
  res.render("host/edithome", {
    pagetitle: "add home to airbag",
    editing: false,
    isLoggedIn: req.isLoggedIn,
    user: req.session.user,
  });
};
exports.getedithome = (req, res, next) => {
  const homeid = req.params.homeid;

  const editing = req.query.editing === "true";
  Home.findById(homeid).then((home) => {
    if (!home) {
      console.log("home not found for editing");
      return res.redirect("/host-home-list");
    } else {
      res.render("host/edithome", {
        pagetitle: "edit your page",
        editing: editing,
        home: home,
        isLoggedIn: req.isLoggedIn,
        user: req.session.user,
      });
    }
  });
};

exports.homeResult = (req, res, next) => {
  const { name, price, location, rating, description } = req.body;
  console.log(name, price, location, rating, description);

  if (!req.file) {
    return res
      .status(400)
      .send(
        "<h1>Please select a valid image (png, jpg, jpeg)</h1><a href='/contact-us'>Go back</a>",
      );
  }

  const photo = req.file.filename;
  const home = new Home({
    name,
    price,
    location,
    rating,
    description,
   
  });

  home.save().then(() => {
    console.log("home save sucessfully");
    res.redirect("/");
  });
};

exports.hosthome = (req, res, next) => {
  Home.fetchAll().then((registerdHome) => {
    res.render("host/hosthomelist", {
      registerdHome,
      pagetitle: "host-Home",
      isLoggedIn: req.isLoggedIn,
      user: req.session.user,
    });
  });
};
exports.postedithome = (req, res, next) => {
  const { id, name, price, location, rating, description } = req.body;

  Home.findById(id).then((home) => {
    if (!home) {
      console.log("home not found for updating");
      return res.redirect("/host-home-list");
    }

    home.name = name;
    home.price = price;
    home.location = location;
    home.rating = rating;
    home.description = description;

    if (req.file) {
      if (home.photo) {
        fs.unlink(home.photo, (err) => {
          if (err) console.log("error while deleting old photo", err);
        });
      }
      home.photo = req.file.filename;
    }

    home.save().then(() => {
      console.log("home updated sucessfully");
      res.redirect("/host-home-list");
    });
  });
};

exports.postdelethome = (req, res, next) => {
  const homeid = req.params.homeid;
  Home.findOneAndDelete(homeid)
    .then(() => {
      res.redirect("/host-home-list");
    })
    .catch((error) => {
      console.log("error whilw deleting", error);
    });
};
