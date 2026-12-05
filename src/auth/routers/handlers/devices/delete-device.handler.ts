import { Request, Response } from "express";
import { tokensRepository } from "../../../repositories/tokens.repository";
import { HttpStatus } from "../../../../core/types/http-statuses";

export const deleteDeviceHandler = async (
    req: Request<{ deviceId: string }>,
    res: Response
) => {
    try {
        const deviceId = req.params.deviceId;
        const userId = req.user!.id;

        // Looking for device in the DB.
        const device = await tokensRepository.findByDeviceId(deviceId);
        if (!device) return res.sendStatus(HttpStatus.NotFound_404);
        // Checking that the device belongs to the current user.
        if (device.userId !== userId) return res.sendStatus(HttpStatus.Forbidden_403);

        await tokensRepository.deleteByDeviceId(deviceId);

        res.sendStatus(HttpStatus.NoContent_204);
    } catch {
        res.sendStatus(HttpStatus.InternalServerError_500);
    }
};
