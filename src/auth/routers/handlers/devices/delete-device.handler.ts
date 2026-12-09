import { Request, Response } from "express";
import { HttpStatus } from "../../../../core/types/http-statuses";
import { authService } from "../../../application/auth.service";

export const deleteDeviceHandler = async (
    req: Request<{ deviceId: string }>,
    res: Response
) => {
    try {
        const userId = req.user!.id;
        const deviceId = req.params.deviceId;

        const result = await authService.deleteDevice(deviceId, userId);

        if (!result.success) {
            const status =
                result.error === 'Forbidden'
                    ? HttpStatus.Forbidden_403
                    : HttpStatus.NotFound_404;
            return res.sendStatus(status);
        }

        res.sendStatus(HttpStatus.NoContent_204);
    } catch {
        res.sendStatus(HttpStatus.InternalServerError_500);
    }
};
