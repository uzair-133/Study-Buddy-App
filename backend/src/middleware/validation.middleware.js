const { body, validationResult } = require('express-validator');

const validateResult = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            message: errors.array()[0].msg,
            errors: errors.array(),
        });
    }
    next();
};

const signupUserValidationRules = [
    body("name")
        .trim()
        .isString()
        .withMessage("Username must be a string")
        .isLength({ min: 3, max: 30 })
        .withMessage("Name must be 3 to 30 characters long"),

    body("email")
        .trim()
        .isEmail()
        .withMessage("Invalid email address"),

    body("password")
        .isLength({ min: 6, max: 64 })
        .withMessage("Password must be 6 to 64 characters long"),

    validateResult,
];

const loginUserValidationRules = [
    body("email")
        .trim()
        .isEmail()
        .withMessage("Invalid email address"),

    body("password")
        .isLength({ min: 6, max: 64 })
        .withMessage("Password must be 6 to 64 characters long"),

    validateResult,
];

const forgotPasswordValidationRules = [
    body("email")
        .trim()
        .isEmail()
        .withMessage("Please provide a valid email address"),

    validateResult,
];

const resetPasswordValidationRules = [
    body("newPassword")
        .isString()
        .isLength({ min: 6, max: 64 })
        .withMessage("Password must be 6 to 64 characters long"),

    validateResult,
];

module.exports = {
    signupUserValidationRules,
    loginUserValidationRules,
    forgotPasswordValidationRules,
    resetPasswordValidationRules,
};
