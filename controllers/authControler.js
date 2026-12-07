const { check, validationResult } = require("express-validator");
const User = require("../models/user.js");
const bcrypt = require("bcrypt");

exports.getlogin = (req, res, next) => {
  res.render("auth/login", {
    pagetitle: "Login",
    isLoggedIn: req.isLoggedIn,
    errors: [],
    oldInput: {
      email: "",
      user:{},
    },
  });
};

exports.postlogin = async (req, res, next) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) {
    return res.status(422).render("auth/login", {
      pagetitle: "login",
      isLoggedIn: false,
      oldInput: { email: email },
      errors: ["Invalid email or password"],
    });
  }
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(422).render("auth/login", {
      pagetitle: "login",
      isLoggedIn: false,
      errors: ["Invalid email or password"],
      oldInput: {
        email: email,
      },
    });
  }
  req.session.isLoggedIn = true;
  req.session.user = {
    _id: user._id.toString(),
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    userType: user.userType,
  };
  req.session.save((err) => {
    if (err) {
      console.error(err);
      return res.status(500).send("Internal Server Error");
    }
    res.redirect("/");
  });
};
exports.postlogout = (req, res, next) => {
  req.session.destroy(() => {
    res.redirect("/log-in");
  });
};

exports.getsignup = (req, res, next) => {
  res.render("auth/signup", {
    pagetitle: "signup",
    isLoggedIn: false,
    errors: [],
    oldInput: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      userType: "",
    },
    user: {},
  });
};

exports.postsignup = [
  check("firstName")
    .trim()
    .notEmpty()
    .withMessage("First name is required")
    .isLength({ min: 2 })
    .withMessage("First name must be at least 2 characters long")
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage("First name can only contain letters"),

  check("lastName")
    .trim()
    .notEmpty()
    .withMessage("Last name is required")
    .isLength({ min: 2 })
    .withMessage("Last name must be at least 2 characters long")
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage("Last name can only contain letters"),

  check("email")
    .trim()
    .isEmail()
    .withMessage("Please enter a valid email")
    .normalizeEmail(),

  check("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long")
    .matches(/[a-z]/)
    .withMessage("Password must contain at least one lowercase letter")
    .matches(/[A-Z]/)
    .withMessage("Password must contain at least one uppercase letter")
    .matches(/[!@#$%^&*(),.?":{}|<>]/)
    .withMessage("Password must contain at least one special character"),

  check("confirm_password").custom((value, { req }) => {
    if (value !== req.body.password) {
      throw new Error("Passwords do not match");
    }
    return true;
  }),

  check("userType")
    .notEmpty()
    .withMessage("User type is required")
    .isIn(["guest", "host"])
    .withMessage("Invalid user type"),

  check("termsAccepted")
    .notEmpty()
    .withMessage("You must accept the terms and conditions")
    .custom((value) => {
      if (value !== "on") {
        throw new Error("You must accept the terms and conditions");
      }
      return true;
    }),

  (req, res, next) => {
    console.log("Signup  working");

    const { firstName, lastName, email, userType, password } = req.body;

    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(422).render("auth/signup", {
        pagetitle: "Signup",
        isLoggedIn: false,

        errors: errors.array().map((err) => err.msg),

        oldInput: {
          firstName,
          lastName,
          email,
          userType,
        },
        user: {},
      });
    }

    bcrypt
      .hash(password, 12)
      .then((hashedPassword) => {
        const user = new User({
          firstName,
          lastName,
          email,
          password: hashedPassword,
          userType,
        });

        return user.save();
      })
      .then(() => {
        res.redirect("/log-in");
      })
      .catch((err) => {
        return res.status(422).render("auth/signup", {
          pagetitle: "Signup",
          isLoggedIn: false,

          errors: [err.message],
          oldInput: {
            firstName,
            lastName,
            email,
            userType,
          },
          user: {},
        });
      });
  },
];
