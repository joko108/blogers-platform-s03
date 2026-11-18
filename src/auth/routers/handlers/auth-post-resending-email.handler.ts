import { Request, Response } from "express";
import { Email } from "../../types/email";
import { authService } from "../../application/auth.service";
import { HttpStatus } from "../../../core/types/http-statuses";
import { createErrorMessage } from "../../../core/middlewares/validation/input-validation-result.middleware";

export const authPostResendingEmailHandler = async (req: Request<{}, {}, Email>, res: Response) => {
    try {
        const { email } = req.body;

        const result = await authService.resendConfirmationEmail(email);

        if (!result.success) {
            res
                .status(HttpStatus.BadRequest_400)
                .send(createErrorMessage([{ message: result.error || 'Confirmation failed', field: 'email' }]));
            return;
        }
        res.sendStatus(HttpStatus.NoContent_204);
    } catch {
        res.sendStatus(HttpStatus.InternalServerError_500);
    }
};
