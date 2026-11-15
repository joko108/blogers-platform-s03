import { Request, Response } from "express";
import { AuthAttributes } from "../../application/dto/auth-attributes";
import { authService } from "../../application/auth.service";
import { HttpStatus } from "../../../core/types/http-statuses";

export const authPostHandler = async (
    req: Request<{}, {}, AuthAttributes>,
    res: Response
) => {
    const { loginOrEmail, password } = req.body;

    const result = await authService.loginUser(loginOrEmail, password);
    if (!result) return res.sendStatus(HttpStatus.Unauthorized_401);

    return res.status(HttpStatus.Ok_200).send({ accessToken: result.accessToken });
};
