const path = require("path");
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");
const session = require("express-session");
const MongoStore = require("connect-mongo");

const app = express();

// Middleware
app.use(cors({
  origin: "http://localhost:5000", // Allow frontend origin
  credentials: true
}));

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

//  Session middleware
app.use(session({
  secret: "yourSecretKey", // Use a strong secret in production
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: process.env.MONGO_URI }),
  cookie: {
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24 // 1 day
  }
}));

// PROTECT dashboard.html (only after login)
app.get("/dashboard.html", (req, res, next) => {
  if (!req.session || !req.session.admin) {
    return res.redirect("/login.html");
  }
  next();
});

// Serve static files (after dashboard protection!)
app.use(express.static(path.join(__dirname, "public")));

// Routes
const attendanceRoutes = require("./routes/attendance");
const authRoutes = require("./routes/auth");

app.use("/api", attendanceRoutes);
app.use(authRoutes); // /login and /logout handled here

//  Logout route
app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/login.html");
  });
});

// Root test route
app.get("/", (req, res) => {
  res.send("API is working fine!");
});

//  Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB connection failed:", err));

//  Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
