const express = require("express")
const authController = require("../controller/auth.controller")

const authRoute= express.Router()
/**
 * @method Post /api/auth/register
 * @description Generate otp and create user temporarily
 * @access public
 */
authRoute.post("/register",authController.sendRegisterOtpController)

/**
 * @method Post /api/auth/veify-otp
 * @description Verify otp and register User
 * @access public
 */

authRoute.post("/verify-otp",authController.verifyRegisterOtpController)

authRoute.post("/generate-otp",authController.sendLoginOtpController)

authRoute.post("/login",authController.loginUserController)

authRoute.post("/logout",authController.logoutUserController)

module.exports= authRoute