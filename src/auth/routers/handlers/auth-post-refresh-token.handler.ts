import { Request, Response } from "express";
import { HttpStatus } from "../../../core/types/http-statuses";
import { authService } from "../../application/auth.service";
import { SETTINGS } from "../../../settings/config";

export const authPostRefreshTokenHandler = async (req: Request, res: Response) => {
    try {
        // Extracting refreshToken from cookies.
        const refreshToken = req.cookies.refreshToken;
        if (!refreshToken) {
            res.sendStatus(HttpStatus.Unauthorized_401);
            return;
        }

        // Updating tokens.
        const result = await authService.refreshTokens(refreshToken);
        if (!result) {
            res.sendStatus(HttpStatus.Unauthorized_401);
            return;
        }

        // Sending a new refreshToken to the DB.
        res.cookie('refreshToken', result.refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            maxAge: SETTINGS.RT_TIME * 1000, // 20 second
        });

        // Return accessToken to the body.
        res.status(HttpStatus.Ok_200).send({ accessToken: result.accessToken });
    } catch {
        res.sendStatus(HttpStatus.InternalServerError_500);
    }
};
