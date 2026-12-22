import { body } from "express-validator";

export const recoveryCodeValidation = body('recoveryCode')
    .exists()
    .withMessage('Code must be exist')
    .isString()
    .trim()
    .withMessage('Code must be a string')
    .isLength({ min: 36, max: 36 })
    .isUUID()
    .withMessage('Code must be a valid UUID');
