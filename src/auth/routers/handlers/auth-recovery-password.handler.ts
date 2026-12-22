import { Request, Response } from "express";
import { Email } from "../../types/email";
import { authService } from "../../application/auth.service";
import { HttpStatus } from "../../../core/types/http-statuses";

export const authRecoveryPasswordHandler = async (
    req: Request<{}, {}, Email>,
    res: Response
) => {
    try {
        const { email } = req.body;

        const result = await authService.passwordRecovery(email);
        if (!result) {
            return res.sendStatus(HttpStatus.NoContent_204);  // Return 204 status anyway.
        }

        res.sendStatus(HttpStatus.NoContent_204);
    } catch {
        res.sendStatus(HttpStatus.InternalServerError_500);
    }
};
