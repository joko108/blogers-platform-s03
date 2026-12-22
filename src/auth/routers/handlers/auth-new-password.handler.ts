import { Request, Response } from "express";
import { NewPassword } from "../../types/password";
import { authService } from "../../application/auth.service";
import { HttpStatus } from "../../../core/types/http-statuses";
import { createErrorMessage } from "../../../core/middlewares/validation/input-validation-result.middleware";

export const authNewPasswordHandler = async (
    req: Request<{}, {}, NewPassword>,
    res: Response
) => {
    try {
        const { newPassword, recoveryCode } = req.body;

        const result = await authService.newPassword(newPassword, recoveryCode);
        if (!result.success) {
            return res
                .status(HttpStatus.BadRequest_400)
                .send(createErrorMessage([{ message: 'Password not change', field: 'newPassword'}]));
        }
        res.sendStatus(HttpStatus.NoContent_204);
    } catch {
        res.sendStatus(HttpStatus.InternalServerError_500);
    }
};
