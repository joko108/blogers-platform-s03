import { usersRepository } from "../../users/repositories/users.repository";
import { bcryptService } from "../adapters/bcrypt.service";
import { jwtService } from "../adapters/jwt.service";
import { WithId } from "mongodb";
import { IUserDb } from "../../users/types/i-user-db";
import { randomUUID } from "node:crypto";
import { add } from "date-fns/add";
import { nodemailerService } from "../adapters/nodemailer.service";
import { emailExamples } from "../adapters/emailExpamples";
import { tokensRepository } from "../repositories/tokens.repository";

export const authService = {
    async registerUser(login: string, pass: string, email: string): Promise<string | null> {
        const user = await usersRepository.doesExistByLoginOrEmail(login, email);
        if (user) return null;

        const passwordHash = await bcryptService.generateHash(pass);

        const newUser: IUserDb = {
            login: login,
            email: email,
            passwordHash: passwordHash,
            createdAt: new Date(),
            emailConfirmation: {
                confirmationCode: randomUUID(),
                expirationDate: add(new Date(), {
                    hours: 1,
                    minutes: 30,
                }),
                isConfirmed: false,
            },
        };
        const userId = await usersRepository.create(newUser);

        nodemailerService.sendEmail(
            newUser.email,
            newUser.emailConfirmation.confirmationCode,
            emailExamples.registrationEmail
        ).catch(er => console.error('Error in send email:', er));

        return userId;
    },

    async confirmEmail(code: string): Promise<{ success: boolean; error?: string }> {

        // Find user by code.
        const user = await usersRepository.findByConfirmationCode(code);
        if (!user) {
            return { success: false, error: 'Incorrect code' };
        }

        // If the email is confirmed, no need to confirm it again.
        if (user.emailConfirmation.isConfirmed) {
            return { success: false, error: 'Email already confirmed' };
        }

        // Check the expiration date of code.
        if (user.emailConfirmation.expirationDate < new Date()) {
            return { success: false, error: 'Confirmation code is expired' };
        }

        // If everything is fine, confirm the email.
        await usersRepository.confirmEmail(user._id.toString());
        return { success: true };
    },

    async resendConfirmationEmail(email: string): Promise<{ success: boolean, error?: string }> {

        // Find user by email.
        const user = await usersRepository.findByEmail(email);
        if (!user) {
            return { success: false, error: 'Incorrect email' };
        }

        // If the email is confirmed, no need to send it again.
        if (user.emailConfirmation.isConfirmed) {
            return { success: false, error: 'Email is already confirmed' };
        }

        // Generating a new UUID code and new expiration date.
        const newCode = randomUUID();
        const newExpirationDate = add(new Date(), { hours: 1, minutes: 30 });

        // Update data in DB.
        await usersRepository.updateConfirmationCode(
            user._id.toString(),
            newCode,
            newExpirationDate,
        );

        // Send the new mail (async).
        nodemailerService
            .sendEmail(email, newCode, emailExamples.registrationEmail)
            .catch((er) => console.error('Error in send email', er));

        return { success: true };
    },

    async loginUser(
        loginOrEmail: string,
        password: string
    ): Promise<{ accessToken: string, refreshToken: string } | null> {
        const user = await this.checkUserCredentials(loginOrEmail, password);
        if (!user) {
            return null;
        }

        const userId = user._id.toString();

        // Create access and refresh tokens.
        const accessToken = await jwtService.createAccessToken(userId);
        const refreshToken = await jwtService.createRefreshToken(userId, randomUUID());

        // Save refresh token to the DB.
        await tokensRepository.create(userId, refreshToken);

        return { accessToken, refreshToken };
    },

    async checkUserCredentials(
        loginOrEmail: string,
        password: string
    ): Promise<WithId<IUserDb> | null> {
        const user = await usersRepository.findByLoginOrEmail(loginOrEmail);
        if (!user) return null;

        // Check email confirmation.
        if (!user.emailConfirmation.isConfirmed) {
            return null;
        }

        const isPassCorrect = await bcryptService.checkPassword(password, user.passwordHash);
        if (!isPassCorrect) return null;

        return user;
    },

    // Update access and refresh tokens (Refresh Token Rotation).
    async refreshTokens(
        refreshToken: string
    ): Promise<{ accessToken: string, refreshToken: string } | null> {

        // Check validation of JWT refresh token.
        const payload = await jwtService.verifyRefreshToken(refreshToken);
        if (!payload) return null;

        // Find token in DB.
        const tokenRecord = await tokensRepository.findByRefreshToken(refreshToken);
        if (!tokenRecord) return null;

        // Check whether the token has been revoked.
        if (tokenRecord.isRevoked) return null;

        // Invalidate the old refresh token.
        await tokensRepository.revokeToken(refreshToken);

        // Creating new tokens;
        const userId = payload.userId;
        const newAccessToken = await jwtService.createAccessToken(userId);
        const newRefreshToken = await jwtService.createRefreshToken(userId, randomUUID());

        // Save new refresh token to the DB.
        await tokensRepository.create(userId, newRefreshToken);

        return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    },

    // Logout.
    async logout(refreshToken: string): Promise<boolean> {

        // Check validation of JWT token.
        const payload = await jwtService.verifyRefreshToken(refreshToken);
        if (!payload) return false;

        // Looking for a token in the DB.
        const tokenRecord = await tokensRepository.findByRefreshToken(refreshToken);
        if (!tokenRecord || tokenRecord.isRevoked) {
            return false;
        }

        // Invalidate the old token.
        return await tokensRepository.revokeToken(refreshToken);
    },
};
