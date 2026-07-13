require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");

const app = express();

const cookieParser = require("cookie-parser");


const authRoutes = require("./routes/authRoutes");

// ✅ middleware MUST be here
app.use(cookieParser()); // Use cookie-parser middleware to parse cookies in incoming requests
app.use(express.json());
app.use(express.urlencoded({ extended: true }));




app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.send("Server Running");
});

const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");

    app.listen(process.env.PORT, () => {
      console.log(`Server running on ${process.env.PORT}`);
    });
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

startServer();