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


// HOME ROUTE
app.get("/", (req, res) => {
  res.send("Backend is running 🚀");
});


// PROFILE ROUTE
app.get("/profile", (req, res) => {
  res.json({
    success: true,
    name: "Rehan",
    message: "Profile API working successfully"
  });
});


// PORT
const PORT = process.env.PORT || 5000;


// START SERVER
app.listen(PORT, () => {
  console.log(`Server Running on ${PORT}`);
});