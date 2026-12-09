import { Request, Response, NextFunction } from "express";
import { HttpStatus } from "../../core/types/http-statuses";
import { jwtService } from "../adapters/jwt.service";
import { tokensRepository } from "../repositories/tokens.repository";

export const refreshTokenGuard = async (req: Request, res: Response, next: NextFunction) => {
    try {
        // Extracting refresh token from cookie.
        const refreshToken = req.cookies?.refreshToken;
        if (!refreshToken) {
            return res.sendStatus(HttpStatus.Unauthorized_401);
        }

        // Checking validation of JWT.
        const payload = await jwtService.verifyRefreshToken(refreshToken);
        if (!payload) {
            return res.sendStatus(HttpStatus.Unauthorized_401);
        }

        // Checking that the refresh token exists.
        const device = await tokensRepository.findByRefreshToken(refreshToken);
        if (!device) {
            return res.sendStatus(HttpStatus.Unauthorized_401);
        }

        // Passing data to req.user for handlers.
        req.user = { id: payload.userId, deviceId: payload.deviceId };
        return next();
    } catch {
        return res.sendStatus(HttpStatus.InternalServerError_500);
    }
};
