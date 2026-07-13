
const express = require("express");
const router = express.Router();

const bcrypt = require("bcrypt");
const User = require("../models/User");

const jwt = require("jsonwebtoken");
require("dotenv").config();

const authMiddleware = require("../middlewares/authMiddleware");






router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      userId: user._id,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
});



//login 

router.post("/login", async (req, res) => {
  try {
    console.log("Headers:", req.headers);
    console.log("Body:", req.body);
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials",
      });
    }

  const accessToken = jwt.sign(
    { userId: user._id },
    process.env.JWT_SECRET,
    {
        expiresIn: "15m",
    }
);

const refreshToken = jwt.sign(
    { userId: user._id },
    process.env.JWT_SECRET,
    {
        expiresIn: "30d",
    }
);

res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    sameSite: "strict",
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
});

    res.status(200).json({
  success: true,
  message: "Login successful",
  accessToken,
});
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
});


router.get(
    "/dashboard",
    authMiddleware,
    (req, res) => {

        res.json({
            success: true,
            message: "Welcome",
            user: req.user
        });

    }
);


router.post("/refresh-token", (req, res) => {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
        return res.status(401).json({
            success: false,
            message: "No refresh token provided",
        });
    }

    try {
        const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);

        const newAccessToken = jwt.sign(
            { userId: decoded.userId },
            process.env.JWT_SECRET,
            { expiresIn: "15m" }
        );

        return res.status(200).json({
            success: true,
            accessToken: newAccessToken,
        });

    } catch (error) {
        return res.status(403).json({
            success: false,
            message: "Invalid refresh token",
        });
    }
});

router.post("/logout", (req, res) => {

    res.clearCookie("refreshToken");

    return res.status(200).json({
        success: true,
        message: "Logged out successfully"
    });

});

module.exports = router;
