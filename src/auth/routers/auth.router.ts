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
import { getDevicesHandler } from "./handlers/devices/get-devices.handler";
import { deleteAllDevicesHandler } from "./handlers/devices/delete-all-devices.handler";
import { deleteDeviceHandler } from "./handlers/devices/delete-device.handler";

export const authRouter = Router({});

authRouter
    .post(
        AUTH_ROUTES.LOGIN,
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
        authPostConfirmationEmailHandler
    )

    .post(
        AUTH_ROUTES.REGISTRATION_EMAIL_RESENDING,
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
    );
