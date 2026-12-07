//create a user in database
const express = require('express');
const mongoose = require("mongoose");
const jwt = require('jsonwebtoken');
const router = express.Router();
const bcrypt = require('bcrypt');
var nodemailer = require("nodemailer");
require('dotenv').config();
const User = require("../models/user");

//database connection for signup and login functionality
mongoose.connect("mongodb://localhost:27017/userRegistration", {
    useNewUrlParser: true,
    useUnifiedTopology: true,

})
    .then(() => {
        console.log("Database connected successfully");
    })
    .catch((error) => {
        console.log("Error connecting to MongoDB:", error);
    });

router.post("/signup", async (req, res) => {
    try {
        const { username, email, password, role, university } = req.body;

        // Hash the password before saving it
        const hashedPassword = await bcrypt.hash(password, 10);

        const user_register = new User({
            username,
            email,
            password: hashedPassword,
            role,
            university
        });

        const registered = await user_register.save();
        res.status(201).json({ message: "User registered successfully", role: registered.role });
       console.error('successful!');
    }
    catch (error) {
        console.error('Error occurred during user registration:', error); // Log the full error
        res.status(500).json({ message: 'Internal Server Error' });
    }
})

router.post("/login", async (req, res) => {
    const { email, password } = req.body;
    try {

        let user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({ error: 'Invalid login credentials' });
        }

        // Compare hashed passwords
        const passwordMatch = await bcrypt.compare(password, user.password);
        if (!passwordMatch) {
            return res.status(401).json({ error: 'Invalid password' });
        }

        // Generate token with user ID
        const secret = process.env.JWT_SECRET + user.password;
        const token = jwt.sign({ email: user.email, id: user._id }, secret, { expiresIn: '1h' });
        res.json({ message: 'Login successful', role: user.role, token, userId: user._id });
        console.error('Login successful!');

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});


//forget password functionality
const { MongoClient } = require('mongodb');
const uri = 'mongodb://localhost:27017/userRegistration';

// Create a new MongoClient
const client = new MongoClient(uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

// Connect to MongoDB
client.connect()
    .then(() => {
        console.log('Connected to MongoDB');
    })
    .catch(error => {
        console.error('Error connecting to MongoDB:', error);
    });

// Express route for sending password recovery email
router.post('/resetPassword', async (req, res) => {
    const { email } = req.body;

    try {

        let user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const secret = process.env.JWT_SECRET + user.password;
        console.log('JWT_SECRET:', process.env.JWT_SECRET);

        const token = jwt.sign({ email: user.email, id: user._id }, secret, { expiresIn: '1h' });

        //creating a link which sent to user's email
        const link = `http://10.62.48.82:3000/resetPassword/${user._id}/${token}`;
         console.log(link);
        var transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: 'edufyweb@gmail.com',
                pass: 'pwsgrlduohwjfypn'
            },
            tls: {
                rejectUnauthorized: false
            }
        });

        var mailOptions = {
            from: 'edufyweb@gmail.com',
            to: 'aroosashahwar1054@gmail.com',
            subject: 'Recovery password',
            text: `Click this link to reset your password: ${link}`,
        };

        transporter.sendMail(mailOptions, function (error, info) {
            if (error) {
                console.error("Email not sent: ", error);
                return res.status(500).json({ message: "Email not sent", error: error.message });
            } else {
                console.log('Email sent: ' + info.response);
                console.log('email sent successfully!');
            }
        });

    } catch (error) {
        console.error('Error fetching user password:', error);

        return res.status(404).json({ message: "error fetching user password" });
    }
});

//resetPassword api (GET)
router.get('/resetPassword/:id/:token', async (req, res) => {
    const { id, token } = req.params;
    console.log(req.params);
    try {
        let user = await User.findOne({ _id: id });
        if (!user) {
            return res.status(404).json({ message: "Invalid link" });
        }
        const secret = process.env.JWT_SECRET + user.password;
        const verify = jwt.verify(token, secret);

        // If token is verified, redirect to the React app's confirm password page
        return res.redirect(`http://10.62.48.82:3000/resetPassword/${id}/${token}`);

    } catch (error) {
        return res.status(404).json({ message: "Not verified" });
    }
})

//resetPassword api (post)
router.post('/resetPassword/:id/:token', async (req, res) => {
    const { id, token } = req.params;
    const { password } = req.body;
    try {
        let user = await User.findOne({ _id: id });
        if (!user) {
            return res.status(404).json({ message: "Invalid link" });
        }
        const secret = process.env.JWT_SECRET + user.password;
        jwt.verify(token, secret);

        const encryptedPassword = await bcrypt.hash(password, 10);
        await User.updateOne({
            _id: id
        },
            {
                $set: {
                    password: encryptedPassword
                }
            }
        );
        res.json({ status: "Password Updated!" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "something went wrong!" });
    }
})

module.exports = router;