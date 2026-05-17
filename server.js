const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();

app.use(express.json());


// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));


// Home Route
app.get("/", (req, res) => {
  res.send("Backend is running 🚀");
});


// Profile Route
app.get("/profile", (req, res) => {
  res.json({
    name: "Rehan",
    message: "Profile API working successfully"
  });
});


// Server Port
const PORT = process.env.PORT || 5000;


// Start Server
app.listen(PORT, () => {
  console.log(`Server Running on ${PORT}`);
});