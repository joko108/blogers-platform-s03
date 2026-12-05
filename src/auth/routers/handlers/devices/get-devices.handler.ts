import { Request, Response } from "express";
import { tokensRepository } from "../../../repositories/tokens.repository";
import { mapToDeviceViewModel } from "../../mappers/map-to-device-view-model.utils";
import { HttpStatus } from "../../../../core/types/http-statuses";

export const getDevicesHandler = async (req: Request, res: Response) => {
    try {
        const userId = req.user!.id;
        const devices = await tokensRepository.findActiveByUserId(userId);

        // Creating massive of devices.
        const output = devices.map(mapToDeviceViewModel);

        res.status(HttpStatus.Ok_200).send(output);
    } catch {
        res.sendStatus(HttpStatus.InternalServerError_500);
    }
};
