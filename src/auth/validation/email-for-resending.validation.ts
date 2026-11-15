import { body } from "express-validator";

export const emailForResendingValidation = body('email')
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Email is not valid");
