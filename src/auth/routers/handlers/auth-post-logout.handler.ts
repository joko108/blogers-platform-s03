import { Request, Response } from "express";
import { HttpStatus } from "../../../core/types/http-statuses";
import { authService } from "../../application/auth.service";

export const authPostLogoutHandler = async (req: Request, res: Response) => {
    try {
        // Extracting the refreshToken from cookie.
        const refreshToken = req.cookies.refreshToken;
        if (!refreshToken) {
            return res.sendStatus(HttpStatus.Unauthorized_401);
        }

        // If token is there, and it is valid, getting the logout.
        const isLoggedOut = await authService.logout(refreshToken);
        if (!isLoggedOut) {
            return res.sendStatus(HttpStatus.Unauthorized_401);
        }

        // Clearing cookie.
        res.clearCookie('refreshToken', {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
        });

        res.sendStatus(HttpStatus.NoContent_204);
    } catch {
        res.sendStatus(HttpStatus.InternalServerError_500);
    }
};
