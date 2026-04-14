const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const nodemailer = require("nodemailer");
require("dotenv").config();

const User = require("./models/User");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

app.use(session({
    secret: "pgep_secret",
    resave: false,
    saveUninitialized: true
}));

// CONNECT DATABASE
mongoose.connect("mongodb://127.0.0.1:27017/pgep")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

// EMAIL SETUP
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// ADMIN LOGIN
const ADMIN = { username: "admin", password: "1234" };

app.post("/login", (req, res) => {
    const { username, password } = req.body;

    if (username === ADMIN.username && password === ADMIN.password) {
        req.session.loggedIn = true;
        res.redirect("/dashboard.html");
    } else {
        res.send("Invalid login");
    }
});

function checkAuth(req, res, next) {
    if (req.session.loggedIn) next();
    else res.redirect("/login.html");
}

// SUBMIT APPLICATION
app.post("/submit", async (req, res) => {
    const user = new User({
        id: "PGEP-" + Date.now(),
        ...req.body
    });

    await user.save();

    // SEND EMAIL
    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: user.email,
        subject: "PGEP Application Received",
        text: `Hello ${user.firstName}, your application has been received. We will review and contact you.`
    });

    res.json({ message: "Success" });
});

// GET USERS
app.get("/users", checkAuth, async (req, res) => {
    const users = await User.find();
    res.json(users);
});

// UPDATE STATUS
app.post("/update", checkAuth, async (req, res) => {
    const { id, status } = req.body;

    const user = await User.findOneAndUpdate({ id }, { status });

    // EMAIL UPDATE
    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: user.email,
        subject: "PGEP Application Update",
        text: `Hello ${user.firstName}, your application status is now: ${status}.`
    });

    res.json({ message: "Updated" });
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));