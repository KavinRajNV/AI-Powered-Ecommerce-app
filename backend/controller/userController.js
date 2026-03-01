import userModel from '../models/userModel.js';
import validator from 'validator';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { sendEmail } from '../utils/mailService.js';
import { generateTemplate } from '../utils/emailTemplates.js';

const createToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET)
}

//route for user login
const loginUser = async (req, res) => {
    try {

        const { email, password } = req.body;
        const user = await userModel.findOne({ email });

        if (!user) {
            return res.json({ success: false, message: "User does not exist" })
        }
        const isMatch = await bcrypt.compare(password, user.password);

        if (isMatch) {
            const token = createToken(user._id);
            res.json({ success: true, token })
        } else {
            return res.json({ success: false, message: "Invalid credentials" })
        }
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error in logging in" })

    }

}


//route for user registration
const registerUser = async (req, res) => {
    try {

        const { name, email, password } = req.body;

        //checking user already exists or not
        const exists = await userModel.findOne({ email })
        if (exists) {
            return res.json({ success: false, message: "User already exists" })
        }

        //validating email format and strong password
        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: "Please enter a valid email" })
        }
        if (password.length < 8) {
            return res.json({ success: false, message: "Please enter a valid password" })
        }

        //hashing user password
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password, salt)

        //creating user
        const newUser = new userModel({
            name,
            email,
            password: hashedPassword
        })

        const user = await newUser.save()
        //res.json({success:true, message:"User registered successfully", })

        // --- STEP 3: WELCOME EMAIL ---
        try {
            const welcomeTitle = `🎉 Welcome to Forever, ${name}!`;
            const welcomeMessage = `
                We're thrilled to have you here! Explore our store with our advanced AI tools:
                <br><br>
                ✔ <b>AI Shopping Assistant</b>: Chat with our expert bot anytime.<br>
                ✔ <b>Personalized Recommendations</b>: Get outfits tailored to your style and skin tone.<br>
                ✔ <b>Smart Search</b>: Find exactly what you need with AI-powered filtering.
            `;
            const welcomeHtml = generateTemplate(welcomeTitle, welcomeMessage, "Start Shopping", `${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
            await sendEmail(email, "🎉 Welcome to Forever!", welcomeHtml);
        } catch (emailError) {
            console.error("Welcome Email Error:", emailError);
        }

        const token = createToken(user._id);
        res.json({ success: true, token })

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error in registering user" })
    }

}

//route for admin login
const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
            res.json({ success: true, token: "testtoken" })
        } else {
            res.json({ success: false, message: "Invalid admin credentials" })
        }

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error in admin login" })
    }

}

export { loginUser, registerUser, adminLogin };