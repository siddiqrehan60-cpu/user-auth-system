const cors = require("cors");
const jwt = require("jsonwebtoken");
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

require("dotenv").config();

const app = express();



/* ================= MIDDLEWARE ================= */

app.use(cors());

app.use(express.json());



/* ================= DATABASE CONNECTION ================= */

mongoose.connect(process.env.MONGO_URI)

.then(() => {

  console.log("MongoDB Connected");

  app.listen(5000, () => {
    console.log("Server Running on 5000");
  });

})

.catch((err) => {
  console.log(err);
});



/* ================= USER SCHEMA ================= */

const userSchema = new mongoose.Schema({

  name: String,

  email: String,

  password: String,

});

const User = mongoose.model("User", userSchema);



/* ================= NOTE SCHEMA ================= */

const noteSchema = new mongoose.Schema({

  text: String,

  userEmail: String,

});

const Note = mongoose.model("Note", noteSchema);



/* ================= SIGNUP API ================= */

app.post("/signup", async (req, res) => {

  try {

    const { name, email, password } = req.body;



    // EMPTY FIELD CHECK

    if (!name || !email || !password) {

      return res.status(400).json({
        message: "All fields are required",
      });

    }



    // PASSWORD LENGTH CHECK

    if (password.length < 6) {

      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });

    }



    // EMAIL EXISTS CHECK

    const existingUser = await User.findOne({ email });

    if (existingUser) {

      return res.status(400).json({
        message: "Email already registered",
      });

    }



    // HASH PASSWORD

    const hashedPassword = await bcrypt.hash(password, 10);



    // CREATE USER

    const newUser = new User({

      name,

      email,

      password: hashedPassword,

    });

    await newUser.save();



    res.json({
      message: "User Saved Successfully",
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error saving user",
    });

  }

});



/* ================= LOGIN API ================= */

app.post("/login", async (req, res) => {

  try {

    const { email, password } = req.body;



    const user = await User.findOne({ email });



    // USER NOT FOUND

    if (!user) {

      return res.status(404).json({
        message: "User not found",
      });

    }



    // PASSWORD CHECK

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {

      return res.status(400).json({
        message: "Invalid password",
      });

    }



    // CREATE TOKEN

    const token = jwt.sign(

      { email: user.email },

      process.env.JWT_SECRET,

      { expiresIn: "1h" }

    );



    res.json({

      message: "Login Successful",

      token,

    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Login Error",
    });

  }

});



/* ================= PROFILE API ================= */

app.get("/profile", (req, res) => {

  try {

    const token =
      req.headers.authorization.split(" ")[1];



    const verified = jwt.verify(

      token,

      process.env.JWT_SECRET

    );



    res.json({

      message: "Welcome User",

      user: verified,

    });

  } catch (error) {

    res.status(401).json({
      message: "Access Denied",
    });

  }

});



/* ================= ADD NOTE API ================= */

app.post("/notes", async (req, res) => {

  try {

    const token =
      req.headers.authorization.split(" ")[1];



    const verified = jwt.verify(

      token,

      process.env.JWT_SECRET

    );



    const newNote = new Note({

      text: req.body.text,

      userEmail: verified.email,

    });



    await newNote.save();



    res.json({
      message: "Note Added",
    });

  } catch (error) {

    console.log(error);

    res.status(401).json({
      message: "Access Denied",
    });

  }

});



/* ================= GET NOTES API ================= */

app.get("/notes", async (req, res) => {

  try {

    const token =
      req.headers.authorization.split(" ")[1];



    const verified = jwt.verify(

      token,

      process.env.JWT_SECRET

    );



    const notes = await Note.find({

      userEmail: verified.email,

    });



    res.json(notes);

  } catch (error) {

    console.log(error);

    res.status(401).json({
      message: "Access Denied",
    });

  }

});