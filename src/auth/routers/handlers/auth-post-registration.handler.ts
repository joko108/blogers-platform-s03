import { Request, Response } from "express";
import { UsersAttributes } from "../../../users/application/dtos/users-attributes";
import { authService } from "../../application/auth.service";
import { HttpStatus } from "../../../core/types/http-statuses";
import { createErrorMessage } from "../../../core/middlewares/validation/input-validation-result.middleware";

export const authPostRegistrationHandler = async (
    req: Request<{}, {}, UsersAttributes>,
    res: Response
) => {
    try {
        const { login, password, email } = req.body;

        const result = await authService.registerUser(login, password, email);
        if (!result) {
            res
                .status(HttpStatus.BadRequest_400)
                .send(createErrorMessage([{ message: 'Login or email already exists', field: 'email' }]));
            return;
        }
        res.sendStatus(HttpStatus.NoContent_204);
    } catch {
        res.sendStatus(HttpStatus.InternalServerError_500);
    }
};
