import { Request, Response } from "express";
import { HttpStatus } from "../../../../core/types/http-statuses";
import { authService } from "../../../application/auth.service";

export const deleteAllDevicesHandler = async (req: Request, res: Response) => {
    try {
        const { id: userId, deviceId } = req.user!;
        await authService.deleteAllDevicesExpectCurrent(userId, deviceId!);
        res.sendStatus(HttpStatus.NoContent_204);
    } catch {
        res.sendStatus(HttpStatus.InternalServerError_500);
    }
};
