import { Request, Response } from "express";
import { AuthAttributes } from "../../application/dto/auth-attributes";
import { authService } from "../../application/auth.service";
import { HttpStatus } from "../../../core/types/http-statuses";
import { SETTINGS } from "../../../settings/config";

export const authPostLoginHandler = async (
    req: Request<{}, {}, AuthAttributes>,
    res: Response
) => {
    try {
        // Extracting the necessary data fot the service.
        const { loginOrEmail, password } = req.body;
        const ip = req.ip || 'unknown';
        const userAgent = req.headers['user-agent'] || 'Unknown device';

        const result = await authService.loginUser(loginOrEmail, password, ip, userAgent);
        if (!result) return res.sendStatus(HttpStatus.Unauthorized_401);

        // Sending refreshToken to the cookie.
        res.cookie('refreshToken', result.refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            maxAge: SETTINGS.RT_TIME * 1000, // 20 seconds
        });

        // Return accessToken to the body.
        res.status(HttpStatus.Ok_200).send({ accessToken: result.accessToken });
    } catch {
        res.sendStatus(HttpStatus.InternalServerError_500);
    }
};
