const User = require("../models/user");
const Home = require("../models/home");

exports.home = (req, res, next) => {
  Home.fetchAll()
    .then((registerdHome) => {
      res.render("store/homelist", {
        registerdHome,
        pagetitle: "airbnb-home",
        isLoggedIn: req.isLoggedIn,
        user: req.session.user,
      });
    })
    .catch((err) => {
      console.log(err);
    });
};

exports.getindex = (req, res, next) => {
  Home.fetchAll()
    .then((registerdHome) => {
      res.render("store/index", {
        registerdHome,
        pagetitle: "home-index",
        isLoggedIn: req.isLoggedIn,
        user: req.session.user,
      });
    })
    .catch((err) => {
      console.log(err);
    });
};

exports.getbilling = (req, res, next) => {
  if (!req.isLoggedIn || !req.session.user) {
    return res.redirect("/log-in");
  }
  const homeId = req.params.homeId;
  Home.findById(homeId)
    .then((home) => {
      if (!home) return res.redirect("/");
      res.render("store/billing", {
        home,
        pagetitle: "Billing",
        isLoggedIn: req.isLoggedIn,
        user: req.session.user,
      });
    })
    .catch((err) => {
      console.log(err);
      res.redirect("/");
    });
};

exports.getbooking = async (req, res, next) => {
  if (!req.isLoggedIn || !req.session.user) {
    return res.redirect("/log-in");
  }
  const user = await User.findById(req.session.user._id).populate("bookings");
  res.render("store/booking", {
    bookedHomes: user.bookings,
    pagetitle: "My-booking",
    isLoggedIn: req.isLoggedIn,
    user: req.session.user,
  });
};

exports.postbookhome = async (req, res, next) => {
  if (!req.isLoggedIn || !req.session.user) {
    return res.redirect("/log-in");
  }
  const homeid = req.params.homeId || req.body.homeid;
  const user = await User.findById(req.session.user._id);
  const alreadyBooked = user.bookings.some(
    (b) => b.toString() === homeid.toString(),
  );
  if (!alreadyBooked) {
    user.bookings.push(homeid);
    await user.save();
  }
  res.redirect("/booking");
};
exports.postaddtofavourit = async (req, res, next) => {
  if (!req.isLoggedIn || !req.session.user) {
    return res.redirect("/log-in");
  }
  const homeid = req.body.homeid;
  const userId = req.session.user._id;
  const user = await User.findById(userId);
  if (!user.Favourit.includes(homeid)) {
    user.Favourit.push(homeid);
    await user.save();
  }
  res.redirect("/favoritelist");
};

exports.getfavoritelist = async (req, res, next) => {
  if (!req.isLoggedIn || !req.session.user) {
    return res.redirect("/log-in");
  }
  const userId = req.session.user._id;
  const user = await User.findById(userId).populate("Favourit");

  res.render("store/favorutlist", {
    favouritHome: user.Favourit,
    pagetitle: "My-favourite",
    isLoggedIn: req.isLoggedIn,
    user: req.session.user,
  });
};

exports.postfavoritelist = (req, res, next) => {
  console.log("add to favourite list", req.body);

  Favourit.addfavourit(req.body.id, (error) => {
    if (error) {
      console.log("error while adding to favourite");
    }

    res.redirect("/favoritelist");
  });
};

exports.detail = (req, res, next) => {
  if (!req.isLoggedIn || !req.session.user) {
    return res.redirect("/log-in");
  }
  const homeId = req.params.homeId;

  Home.findById(homeId)
    .then((home) => {
      if (!home) {
        return res.redirect("/");
      }

      res.render("store/home-details", {
        home,
        pagetitle: "home-Details",
        isLoggedIn: req.isLoggedIn,
        user: req.session.user,
      });
    })
    .catch(next);
};

exports.postdeletfevrate = async (req, res, next) => {
  if (!req.isLoggedIn || !req.session.user) {
    return res.redirect("/log-in");
  }
  const homeid = req.params.homeid;
  const userId = req.session.user._id;
  const user = await User.findById(userId);
  if (user.Favourit.includes(homeid)) {
    user.Favourit = user.Favourit.filter(favoriteId => favoriteId.toString() !== homeid.toString()
    );
    await user.save();
  }
  res.redirect("/favoritelist");
};
