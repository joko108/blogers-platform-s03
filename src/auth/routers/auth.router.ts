import { Router } from "express";
import { AUTH_ROUTES } from "../constants/auth.path";
import { passwordValidation } from "../validation/password-input-dto.validation";
import { loginOrEmailValidation } from "../validation/login-or-email-input-dto.validation";
import { inputValidationResultMiddleware } from "../../core/middlewares/validation/input-validation-result.middleware";
import { authPostHandler } from "./handlers/auth-post.handler";
import { accessTokenGuard } from "../guards/access-token.guard";
import { authGetHandler } from "./handlers/auth-get.handler";
import { emailValidation, loginValidation } from "../../users/validation/user-input-dto.validation";
import { authPostRegistrationHandler } from "./handlers/auth-post-registration.handler";
import { codeValidation } from "../validation/code.validation";
import { authPostConfirmationHandler } from "./handlers/auth-post-confirmation.handler";
import { emailForResendingValidation } from "../validation/email-for-resending.validation";
import { authPostResendingHandler } from "./handlers/auth-post-resending.handler";

export const authRouter = Router({});

authRouter
    .post(
        AUTH_ROUTES.LOGIN,
        passwordValidation,
        loginOrEmailValidation,
        inputValidationResultMiddleware,
        authPostHandler
    )

    .get(
        AUTH_ROUTES.ME,
        accessTokenGuard,
        authGetHandler,
    )

    .post(
        AUTH_ROUTES.REGISTRATION,
        passwordValidation,
        loginValidation,
        emailValidation,
        inputValidationResultMiddleware,
        authPostRegistrationHandler
    )

    .post(
        AUTH_ROUTES.REGISTRATION_CONFIRMATION,
        codeValidation,
        inputValidationResultMiddleware,
        authPostConfirmationHandler
    )

    .post(
        AUTH_ROUTES.REGISTRATION_EMAIL_RESENDING,
        emailForResendingValidation,
        inputValidationResultMiddleware,
        authPostResendingHandler
    );
