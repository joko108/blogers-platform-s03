import { Request, Response } from "express";
import { HttpStatus } from "../../../../core/types/http-statuses";
import { jwtService } from "../../../adapters/jwt.service";
import { tokensRepository } from "../../../repositories/tokens.repository";

export const deleteAllDevicesHandler = async (req: Request, res: Response) => {
    try {
        // Extracting refresh token from cookies.
        const refreshToken = req.cookies.refreshToken;
        if (!refreshToken) return res.sendStatus(HttpStatus.Unauthorized_401);

        // Checking validation of JWT and extracting the deviceId.
        const payload = await jwtService.verifyRefreshToken(refreshToken);
        if (!payload) return res.sendStatus(HttpStatus.Unauthorized_401);

        const { userId, deviceId } = payload;

        // Deleting all devices except current one.
        await tokensRepository.deleteAllExceptCurrent(userId, deviceId);

        res.sendStatus(HttpStatus.NoContent_204);
    } catch {
        res.sendStatus(HttpStatus.InternalServerError_500);
    }
};
