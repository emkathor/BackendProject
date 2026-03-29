import { body } from "express-validator";
import { AvailableUserRole } from "../utils/constants.js";

const userRegisterValidator = () => [
    body("username")
        .trim()
        .notEmpty()
        .withMessage("Username is required")
        .isLowercase()
        .withMessage("Username must be lowercase")
        .isLength({ min: 3 })
        .withMessage("Username must be at least 3 characters long"),
    body("email")
        .trim()
        .notEmpty()
        .withMessage("Email is required")
        .isEmail()
        .withMessage("Email is invalid"),
    body("password")
        .trim()
        .notEmpty()
        .withMessage("Password is required"),
];

const userLoginValidator = () => {

    return [
        body("email")
        .optional()
        .isEmail()
        .withMessage("Email is invalid"),
        body("username")
        .optional()
        .notEmpty()
        .withMessage("Username is required"),
        body("password")
        .notEmpty()
        .withMessage("Password is required"),
    ]
}
const userChangeCurrentPasswordValidator = () => {
    return [
        body("oldPassword")
        .notEmpty()
        .withMessage("Old password is required"),
        body("newPassword")
        .notEmpty()
        .withMessage("New password is required"),
    ]
}
const userForgotPasswordRequestValidator = () => {
    return [
        body("email")
        .trim()
        .notEmpty()
        .withMessage("Email is required")
        .isEmail()
        .withMessage("Email is invalid"),
    ]
}
const userResetForgotPasswordValidator = () => {
    return [
        body("resetToken")
        .trim()
        .notEmpty()
        .withMessage("Reset token is required"),
        body("newPassword")
        .trim()
        .notEmpty()
        .withMessage("New password is required"),
    ]
}

const projectCreateValidator = () => {
    return [
        body("name")
        .trim()
        .notEmpty()
        .withMessage("Project name is required"),
        body("description")
        .trim()
        .notEmpty()
        .withMessage("Project description is required"),
    ]
}

const addMemberToProjectValidator = () => {
    return [
        body("email")
        .trim()
        .notEmpty()
        .withMessage("Email is required")
        .isEmail()
        .withMessage("Email is invalid"),
        body("role")
        .optional()
        .isIn(AvailableUserRole)
        .withMessage("Invalid role"),
    ]
}

export {userRegisterValidator, 
    userLoginValidator, 
    userChangeCurrentPasswordValidator, 
    userForgotPasswordRequestValidator, 
    userResetForgotPasswordValidator, 
    projectCreateValidator, 
    addMemberToProjectValidator};