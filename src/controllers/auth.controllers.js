import { User} from "../models/user.models.js";
import { ApiResponse } from "../utils/api-response.js";
import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";
import { sendEmail, emailVerificationMailgenContent, forgotPasswordMailgenContent } from "../utils/mail.js";
import crypto from "crypto";
import jwt from "jsonwebtoken";


const generateAccessAndRefreshTokens = async (userId) => {
    try {
        const user = await User.findById(userId);
        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();
        user.refreshToken = refreshToken;
        await user.save({validateBeforeSave: false })
        return {accessToken, refreshToken}
    } catch (error) {
        throw new ApiError(500, "Something went wrong while generating token", [])
    }
}

const registerUser = asyncHandler(async (req, res) => {
   const {email, username, password, role } = req.body

    const existedUser = await User.findOne({
        $or: [{email},{username}]
    })

    if (existedUser){
        throw new ApiError(409, "User with email or username already exists", [])
    }
    
    const user= await User.create({
        email,
        username,
        password,
        isEmailVerified: false,
        
    })
    const {unHashedToken, hashedToken, tokenExpiry} = user.generateTemporaryToken()

    user.emailVerificationToken = hashedToken;
    user.emailVerificationExpiry = tokenExpiry;

    await user.save({validateBeforeSave: false })
  
    await sendEmail( {

        email: user?.email,
        subject: "Plase verify your email",
        mailgenContent: emailVerificationMailgenContent(user.username, `${req.protocol}://${req.get("host")}/api/v1/users/verify-email/${unHashedToken}`)
    })

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken -emailVerificationToken -emailVerificationExpiry",
    )

    if (!createdUser){
        throw new ApiError (500, "Something went wrong while registering a user")
    }

    return res
    .status(201)
    .json(
        new ApiResponse(200, {user: createdUser}, "User registered successfully and email has been sent on your email.")
    )
})

const login = asyncHandler(async (req, res) => {
    const {email, password, username} = req.body

    if (!email && !username){
        throw new ApiError(400, "Email or username is required", [])
    }

    const user = await User.findOne({
        $or: [{email},{username}]
    })

    if (!user){
        throw new ApiError(404, "User not found", [])
    }

    const isPasswordCorrect= await user.isPasswordCorrect(password)

    if (!isPasswordCorrect){
        throw new ApiError(401, "Invalid password", [])
    }

    const {accessToken, refreshToken} = await generateAccessAndRefreshTokens(user._id)

    const loggedInUser = await User.findById(user._id).select(
        "-password -refreshToken -emailVerificationToken -emailVerificationExpiry",
    )

    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production"
    }

    return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
        new ApiResponse(200, {user: loggedInUser, accessToken, refreshToken}, "User logged in successfully")
    )

})

const logoutUser = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $unset: {
                refreshToken: 1
            }
        },
        { new: true }
    )

    const options = {
        httpOnly: true,
        secure: true
    }

    return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(
        new ApiResponse(200, {}, "User logged out successfully")
    )
})

const getCurrentUser = asyncHandler(async (req, res) => {
    return res
    .status(200)
    .json(
        new ApiResponse(200, req.user, "User fetched successfully")
    )
})
const verifyEmail = asyncHandler(async (req, res) => {
    const {verificationToken} = req.params
    
    if (!verificationToken) {
        throw new ApiError(400, "Email verification token is missing")
    }

    let hashedToken = crypto.createHash("sha256").update(verificationToken).digest("hex")

    const user = await User.findOne({
        emailVerificationToken: hashedToken,
        emailVerificationExpiry: {$gt: Date.now()}
    })

    if (!user){
        throw new ApiError(404, "Invalid or expired token")
    }

    user.isEmailVerified = true
    user.emailVerificationToken = undefined
    user.emailVerificationExpiry = undefined
    await user.save({validateBeforeSave: false})
    return res
    .status(200)
    .json(
        new ApiResponse(200, {}, "Email verified successfully")
    )
})
const resendEmailVerification = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user?._id)
    if (!user){
        throw new ApiError(404, "User not found")
    }
    if (user.isEmailVerified){
        throw new ApiError(400, "Email already verified")
    }
    const {unHashedToken, hashedToken, tokenExpiry} = user.generateTemporaryToken()
    user.emailVerificationToken = hashedToken
    user.emailVerificationExpiry = tokenExpiry
    await user.save({validateBeforeSave: false})
    await sendEmail({
        email: user?.email,
        subject: "Please verify your email",
        mailgenContent: emailVerificationMailgenContent(user.username, `${req.protocol}://${req.get("host")}/api/v1/users/verify-email/${unHashedToken}`)
    })
    return res
    .status(200)
    .json(
        new ApiResponse(200, {}, "Email verification token has been sent on your email.")
    )
})
const refreshAccessToken = asyncHandler (async(req, res) => {
    const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken
    if (!incomingRefreshToken){
        throw new ApiError(401, "Unauthorized")
    }
    const decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET)
    const user = await User.findById(decodedToken._id)
    if (!user){
        throw new ApiError(404, "User not found")
    }
    const {accessToken, refreshToken} = await generateAccessAndRefreshTokens(user._id)
    const loggedInUser = await User.findById(user._id).select(
        "-password -refreshToken -emailVerificationToken -emailVerificationExpiry",
    )
    const options = {
        httpOnly: true,
        secure: true
    }
    return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
        new ApiResponse(200, {user: loggedInUser, accessToken, refreshToken}, "User logged in successfully")
    )
})

const forgotPasswordRequest = asyncHandler (async(req, res) => {
    const { email } = req.body
    const user = await User.findOne({email})
    if (!user) {
        throw new ApiError(404, "User does not exist", [])
    }
    const {unHashedToken, hashedToken, tokenExpiry} = user.generateTemporaryToken();
    
    user.forgotPasswordToken = hashedToken;
    user.forgotPasswordExpiry = tokenExpiry;
    await user.save({validateBeforeSave: false});
    
    await sendEmail({
        email: user?.email,
        subject: "Reset your password",
        mailgenContent: forgotPasswordMailgenContent(user.username, `${process.env.FORGOT_PASSWORD_REDIRECT_URL}/${unHashedToken}`)
    })
    return res
    .status(200)
    .json(
        new ApiResponse(200, {}, "Password reset link has been sent to your email.")
    )
})
const resetForgotPassword = asyncHandler (async(req, res) => {
    const {resetToken} = req.params
    const {password} = req.body
    
    let hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex")
    const user = await User.findOne({
        forgotPasswordToken: hashedToken,
        forgotPasswordExpiry: {$gt: Date.now()}
    })
    if (!user){
        throw new ApiError(404, "Invalid or expired token")
    }
    user.password = password
    user.forgotPasswordToken = undefined
    user.forgotPasswordExpiry = undefined
    await user.save({validateBeforeSave: false})
    return res
    .status(200)
    .json(
        new ApiResponse(200, {}, "Password reset successfully")
    )
})
const changeCurrentPassword = asyncHandler (async(req, res) => {
    const {oldPassword, newPassword} = req.body
    const user = await User.findById(req.user?._id)
    if (!user){
        throw new ApiError(404, "User not found")
    }
    const isPasswordValid = await user.isPasswordCorrect(oldPassword)
    if (!isPasswordValid){
        throw new ApiError(401, "Invalid old password")
    }
    user.password = newPassword
    await user.save({validateBeforeSave: false})
    return res
    .status(200)
    .json(
        new ApiResponse(200, {}, "Password changed successfully")
    )
})
export {
    registerUser,
    login,
    logoutUser,
    getCurrentUser,
    verifyEmail,
    resendEmailVerification,
    refreshAccessToken,
    forgotPasswordRequest,
    resetForgotPassword,
    changeCurrentPassword
};
