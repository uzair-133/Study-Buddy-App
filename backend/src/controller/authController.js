const userModel = require('../models/userModel')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const crypto = require('crypto')
const { sendVerificationEmail, resetPasswordEmail } = require('../utils/sendEmail')

// signup controller
const SignUp = async (req, res) => {
    try {
        const rawName = typeof req.body.name === 'string' ? req.body.name.trim() : '';
        const rawEmail = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
        const { password, role = "student" } = req.body;

        const allowedRoles = ["student", "teacher"];
        if (!allowedRoles.includes(role)) {
            return res.status(400).json({ message: "Invalid role selected" });
        }

        const UserExist = await userModel.findOne({
            $or: [
                { name: rawName },
                { email: rawEmail }
            ]
        }).lean();
        if (UserExist) {
            return res.status(400).json({ message: "User Already Exist. So go to Login Page" })
        }
        const hashed = await bcrypt.hash(password, 10)

        const verificationToken = crypto.randomBytes(32).toString('hex')
        const user = await userModel.create({
            name: rawName,
            email: rawEmail,
            password: hashed,
            role,
            systemRole: false,
            isVerified: false,
            verificationToken
        })

        const frontendUrl = (process.env.FRONTEND_URL || '').trim().replace(/\/+$/, '');
        const verificationLink = `${frontendUrl}/verify-email/${verificationToken}`
        try {
            await sendVerificationEmail(rawEmail, verificationLink)
        } catch (emailErr) {
            console.error("Email sending failed:", emailErr.message || emailErr)
        }

        res.status(201).json({
            message: "User Created Successfully. Verification email sent.",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isVerified: user.isVerified,
            }
        })
    }
    catch (err) {
        console.error("SignUp error:", err);
        res.status(500).json({
            message: "Internal server error"
        })
    }
}

// verify email controller
const verifyEmail = async (req, res) => {
    try {
        const { token } = req.params;
        const user = await userModel.findOne({ verificationToken: token })
        if (!user) {
            return res.status(400).json({ message: "Invalid or expired verification link" })
        }
        user.isVerified = true
        user.verificationToken = undefined
        await user.save()
        res.json({ message: "Email verified successfully! You can now log in." })
    }
    catch (err) {
        console.log(err)
        res.status(500).json({ message: "Internal server error" })
    }
}

// forget password controller
const forgetPassword = async (req, res) => {
    try {
        const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
        if (!email) {
            return res.status(400).json({ message: "Email is required" });
        }
        const user = await userModel.findOne({ email })
        if (!user) {
            return res.status(403).json({
                message: "invalid Email"
            })
        }
        const resetToken = crypto.randomBytes(32).toString('hex');
        user.resetPasswordToken = resetToken
        user.resetPasswordExpires = Date.now() + 15 * 60 * 1000
        await user.save()

        const frontendUrl = (process.env.FRONTEND_URL || '').trim().replace(/\/+$/, '');
        const resetLink = `${frontendUrl}/reset-password/${resetToken}`
        await resetPasswordEmail(user.email, resetLink)
        res.json({ message: "Password reset link sent to your email" })

    }
    catch (err) {
        console.error("forgetPassword error:", err);
        res.status(500).json({ message: "Internal server error" })
    }
}

// reset password controller
const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { newPassword } = req.body

        if (typeof newPassword !== 'string' || newPassword.length < 6 || newPassword.length > 64) {
            return res.status(400).json({ message: "Password must be between 6 and 64 characters" });
        }

        const user = await userModel.findOne({
            resetPasswordToken: token,
            resetPasswordExpires: { $gt: Date.now() }
        })
        if (!user) {
            return res.status(400).json({ message: "Invalid or expired reset link" })
        }
        const hashedPassword = await bcrypt.hash(newPassword, 10)
        user.password = hashedPassword
        user.resetPasswordToken = undefined
        user.resetPasswordExpires = undefined
        await user.save()
        res.json({ message: "Password reset successful! You can now log in." })
    }
    catch (err) {
        console.error("resetPassword error:", err);
        res.status(500).json({ message: "Internal server error" })
    }
}


// login controller
const LogIn = async (req, res) => {
    try {
        const rawName = typeof req.body.name === 'string' ? req.body.name.trim() : '';
        const rawEmail = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
        const { password } = req.body;

        const lookupConditions = [];
        if (rawName) lookupConditions.push({ name: rawName });
        if (rawEmail) lookupConditions.push({ email: rawEmail });
        if (lookupConditions.length === 0) {
            return res.status(400).json({ message: "Email or username is required" });
        }

        const user = await userModel.findOne({
            $or: lookupConditions
        }).lean()
        if (!user) {
            return res.status(404).json({
                message: "User Not Found"
            })
        }
        const isMAtch = await bcrypt.compare(password, user.password)
        if (!isMAtch) {
            return res.status(400).json({
                message: "Password Not Match"
            })
        }

        if (!user.isVerified) {
            return res.status(403).json({ message: "Please verify your email before logging in" })
        }
        const token = jwt.sign({
            id: user._id,
            role: user.role,
            name: user.name,
        }, process.env.JWT_SECRET, {
            expiresIn: "7d"
        })
        const isProduction = process.env.NODE_ENV === 'production' || !!process.env.VERCEL;
        res.cookie("token", token, {
            httpOnly: true,
            sameSite: isProduction ? 'none' : 'lax',
            secure: isProduction,
            maxAge: 7 * 24 * 60 * 60 * 1000
        });
        res.status(200).json({
            message: "Login Successfully",
            token,
            user: {
                id: user._id,
                name: user.name,
                role: user.role,
            }
        })
    }
    catch (err) {
        console.error("LogIn error:", err);
        res.status(500).json({
            message: "Internal server error"
        })
    }
}



//Logout Controller
const logOut = async (req, res) => {
    const isProduction = process.env.NODE_ENV === 'production' || !!process.env.VERCEL;
    res.clearCookie("token", {
        httpOnly: true,
        sameSite: isProduction ? 'none' : 'lax',
        secure: isProduction
    })
    res.status(200).json({
        message: "LogOut user"
    })
}



//get user Data
const getMe = async (req, res) => {
    try {
        const user = await userModel.findById(req.user.id).select('-password').lean()
        if (!user) {
            return res.status(404).json({
                message: "User not found"
            })
        }
        res.json({ user })
    } catch (err) {
        res.status(500).json({ message: "Internal server error" })
    }
}


module.exports = {
    SignUp,
    verifyEmail,
    forgetPassword,
    resetPassword,
    LogIn,
    logOut,
    getMe
}