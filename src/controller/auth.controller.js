const userModel = require("../models/user.model")
const otpModel = require("../models/otp.model")
const crypto = require("crypto")
const bcryptjs = require("bcryptjs")
const jwt = require("jsonwebtoken")
const tokenBlacklistModel = require("../models/tokenblacklist.model")
/**
 * @method generateAndSaveOtp
 * @description Generate a 6-digit OTP, hash it, and store it temporarily
 */
async function generateAndSaveOtp({ phoneno, name, email }) {
    const otp = crypto.randomInt(100000, 1000000).toString()
    console.log("Generated OTP:", otp)

    const hashedOtp = await bcryptjs.hash(otp, 10)

    await otpModel.create({
        phoneno,
        name,
        email,
        otp: hashedOtp
    })

    return otp
}

/**
 * @method verifyOtp
 * @description Verify the OTP against the hashed record in the database
 */
async function verifyOtp({ phoneno, otp }) {
    const otpRecord = await otpModel.findOne({ phoneno })

    if (!otpRecord) {
        return {
            valid: false,
            message: "OTP expired or not requested"
        }
    }

    const isOtpMatch = await bcryptjs.compare(otp, otpRecord.otp)

    if (!isOtpMatch) {
        return {
            valid: false,
            message: "Invalid OTP"
        }
    }

    return {
        valid: true,
        otpRecord
    }
}

/**
 * @description Generate OTP and temporarily store user details for registration
 */
async function sendRegisterOtpController(req, res) {
    const { phoneno, name, email } = req.body

    if (!phoneno || !name || !email) {
        return res.status(400).json({
            message: "Phone number, name, and email are required"
        })
    }

    const existingUser = await userModel.findOne({ $or: [{ email }, { phoneno }] })

    if (existingUser) {
        return res.status(409).json({
            message: "An account already exists with this phone number or email"
        })
    }

    await generateAndSaveOtp({ phoneno, name, email })

    return res.status(200).json({
        message: "OTP generated and sent successfully"
    })
}

/**
 * @description Verify registration OTP and create the user account
 */
async function verifyRegisterOtpController(req, res) {
    const { phoneno, otp } = req.body

    if (!phoneno || !otp) {
        return res.status(400).json({
            message: "Phone number and OTP are required"
        })
    }

    const result = await verifyOtp({ phoneno, otp })

    if (!result.valid) {
        return res.status(400).json({
            message: result.message
        })
    }

    const { otpRecord } = result

    const newUser = await userModel.create({
        phoneno: otpRecord.phoneno,
        name: otpRecord.name,
        email: otpRecord.email
    })

    await otpModel.deleteOne({ _id: otpRecord._id })

    const token = jwt.sign(
        { id: newUser._id },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    )

    res.cookie("token", token)

    return res.status(201).json({
        user: newUser,
        message: "User registered successfully"
    })
}

/**
 * @description Check if user exists and send login OTP
 */
async function sendLoginOtpController(req, res) {
    const { phoneno } = req.body

    if (!phoneno) {
        return res.status(400).json({
            message: "Phone number is required"
        })
    }

    const user = await userModel.findOne({ phoneno })

    if (!user) {
        return res.status(404).json({
            message: "Account doesn't exist with this phone number"
        })
    }

    await generateAndSaveOtp({
        phoneno,
        name: user.name,
        email: user.email
    })

    return res.status(200).json({
        message: "OTP generated and sent successfully"
    })
}

/**
 * @description Verify login OTP and issue authentication token
 */
async function loginUserController(req, res) {
    const { phoneno, otp } = req.body

    if (!phoneno || !otp) {
        return res.status(400).json({
            message: "Phone number and OTP are required"
        })
    }

    const user = await userModel.findOne({ phoneno })

    if (!user) {
        return res.status(404).json({
            message: "Account doesn't exist with this phone number"
        })
    }

    const result = await verifyOtp({ phoneno, otp })

    if (!result.valid) {
        return res.status(400).json({
            message: result.message
        })
    }

    await otpModel.deleteOne({ _id: result.otpRecord._id })

    const token = jwt.sign(
        { id: user._id },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    )

    res.cookie("token", token)

    return res.status(200).json({
        user,
        message: "User logged in successfully"
    })
}

async function logoutUserController(req, res) {
    const token = req.cookies.token || req.headers.authrization?.split(" ")[1]

    if (!token) {
        return res.status(400).json({
            message: "Token not found"
        })
    }
    await tokenBlacklistModel.create({
        token: token
    })

    res.cookie("token", "")

    return res.status(200).json({
        message: "user logout successfully"
    })

}

module.exports = {
    sendRegisterOtpController,
    verifyRegisterOtpController,
    sendLoginOtpController,
    loginUserController,
    logoutUserController
}