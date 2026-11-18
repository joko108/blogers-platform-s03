import { Request, Response } from "express";
import { authService } from "../../application/auth.service";
import { HttpStatus } from "../../../core/types/http-statuses";
import { createErrorMessage } from "../../../core/middlewares/validation/input-validation-result.middleware";
import { Code } from "../../types/code";

export const authPostConfirmationEmailHandler = async (req: Request<{}, {}, Code>, res: Response) => {
    try {
        const { code } = req.body;

        const result = await authService.confirmEmail(code);

        if (!result.success) {
            res
                .status(HttpStatus.BadRequest_400)
                .send(createErrorMessage([{ message: result.error || 'Confirmation failed', field: 'code' }]));
            return;
        }

        res.sendStatus(HttpStatus.NoContent_204);
    } catch {
        res.sendStatus(HttpStatus.InternalServerError_500);
    }
};
