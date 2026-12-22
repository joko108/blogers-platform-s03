import { Router } from "express";
import { AUTH_ROUTES } from "../constants/auth.path";
import { passwordValidation } from "../validation/password-input-dto.validation";
import { loginOrEmailValidation } from "../validation/login-or-email-input-dto.validation";
import { inputValidationResultMiddleware } from "../../core/middlewares/validation/input-validation-result.middleware";
import { authPostLoginHandler } from "./handlers/auth-post-login.handler";
import { accessTokenGuard } from "../guards/access-token.guard";
import { authGetHandler } from "./handlers/auth-get.handler";
import { emailValidation, loginValidation } from "../../users/validation/user-input-dto.validation";
import { authPostRegistrationHandler } from "./handlers/auth-post-registration.handler";
import { codeValidation } from "../validation/code.validation";
import { authPostConfirmationEmailHandler } from "./handlers/auth-post-confirmation-email.handler";
import { emailForResendingValidation } from "../validation/email-for-resending.validation";
import { authPostResendingEmailHandler } from "./handlers/auth-post-resending-email.handler";
import { authPostRefreshTokenHandler } from "./handlers/auth-post-refresh-token.handler";
import { authPostLogoutHandler } from "./handlers/auth-post-logout.handler";
import { rateLimitMiddleware } from "../../core/middlewares/rate-limit.middleware";
import { authRecoveryPasswordHandler } from "./handlers/auth-recovery-password.handler";
import { recoveryCodeValidation } from "../validation/recovery-code.validation";
import { authNewPasswordHandler } from "./handlers/auth-new-password.handler";
import { newPasswordValidation } from "../validation/new-password-input-dto.validation";

export const authRouter = Router({});

authRouter
    .post(
        AUTH_ROUTES.LOGIN,
        rateLimitMiddleware,
        passwordValidation,
        loginOrEmailValidation,
        inputValidationResultMiddleware,
        authPostLoginHandler
    )

    .get(
        AUTH_ROUTES.ME,
        accessTokenGuard,
        authGetHandler
    )

    .post(
        AUTH_ROUTES.REGISTRATION,
        rateLimitMiddleware,
        passwordValidation,
        loginValidation,
        emailValidation,
        inputValidationResultMiddleware,
        authPostRegistrationHandler
    )

    .post(
        AUTH_ROUTES.REGISTRATION_CONFIRMATION,
        rateLimitMiddleware,
        codeValidation,
        inputValidationResultMiddleware,
        authPostConfirmationEmailHandler
    )

    .post(
        AUTH_ROUTES.REGISTRATION_EMAIL_RESENDING,
        rateLimitMiddleware,
        emailForResendingValidation,
        inputValidationResultMiddleware,
        authPostResendingEmailHandler
    )

    .post(
        AUTH_ROUTES.REFRESH_TOKEN,
        authPostRefreshTokenHandler
    )

    .post(
        AUTH_ROUTES.LOGOUT,
        authPostLogoutHandler
    )

    .post(
        AUTH_ROUTES.PASSWORD_RECOVERY,
        rateLimitMiddleware,
        emailForResendingValidation,
        inputValidationResultMiddleware,
        authRecoveryPasswordHandler
    )

    .post(
        AUTH_ROUTES.NEW_PASSWORD,
        rateLimitMiddleware,
        newPasswordValidation,
        recoveryCodeValidation,
        inputValidationResultMiddleware,
        authNewPasswordHandler
    )
