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
import { SETTINGS } from "../../settings/config";
import { TokenDbModel } from "../types/token-db.model";

export const authService = {
    async registerUser(login: string, pass: string, email: string): Promise<string | null> {
        // Checking existing user's credentials.
        const user = await usersRepository.doesExistByLoginOrEmail(login, email);
        if (user) return null;

        // Generating password hash for new user obj.
        const passwordHash = await bcryptService.generateHash(pass);

        const newUser: IUserDb = {
            login: login,
            email: email,
            passwordHash: passwordHash,
            createdAt: new Date(),
            emailConfirmation: {
                confirmationCode: randomUUID(),
                expirationDate: add(new Date(), { hours: 1, minutes: 30 }),
                isConfirmed: false,
            },
            passwordRecovery: {
                recoveryCode: '',
                expirationDate: new Date(),
            },
        };
        const userId = await usersRepository.create(newUser);

        // Sending letter to new user to confirmation his email.
        nodemailerService.sendEmail(
            newUser.email,
            newUser.emailConfirmation.confirmationCode,
            emailExamples.registrationEmail
        ).catch(er => console.error('Error in send email:', er));

        return userId;
    },

    async confirmEmail(code: string): Promise<{ success: boolean; error?: string }> {
        // Finding user by confirmation code.
        const user = await usersRepository.findByConfirmationCode(code);
        if (!user) {
            return { success: false, error: 'Incorrect code' };
        }

        // If email is confirmed, no need to confirm it again.
        if (user.emailConfirmation.isConfirmed) {
            return { success: false, error: 'Email is already confirmed' };
        }

        // Checking the expiration date of code.
        if (user.emailConfirmation.expirationDate < new Date()) {
            return { success: false, error: 'Confirmation code is expired' };
        }

        // If everything is fine, confirm the email.
        await usersRepository.confirmEmail(user._id.toString());
        return { success: true };
    },

    async resendConfirmationEmail(email: string): Promise<{ success: boolean, error?: string }> {
        // Finding user by email.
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

        // Updating data in DB.
        await usersRepository.updateConfirmationCode(
            user._id.toString(),
            newCode,
            newExpirationDate,
        );

        // Sending the new latter (async).
        nodemailerService
            .sendEmail(email, newCode, emailExamples.registrationEmail)
            .catch((er) => console.error('Error in send email', er));

        return { success: true };
    },

    async loginUser(
        loginOrEmail: string,
        password: string,
        ip: string,
        userAgent: string,
    ): Promise<{ accessToken: string, refreshToken: string } | null> {
        // Checking the credentials.
        const user = await this.checkUserCredentials(loginOrEmail, password);
        if (!user) {
            return null;
        }

        const userId = user._id.toString();

        // Generating device id (UUID for device).
        const deviceId = randomUUID();

        // Creating access and refresh tokens.
        const accessToken = await jwtService.createAccessToken(userId);
        const refreshToken = await jwtService.createRefreshToken(userId, deviceId);

        // Calculating expiration date of refresh token.
        const expireAt = new Date(Date.now() + SETTINGS.RT_TIME * 1000);

        // Creating device obj for DB.
        const device: TokenDbModel = {
            userId,
            deviceId,
            refreshToken,
            ip,
            title: userAgent || 'Unknown device',
            issuedAt: new Date(),
            expireAt,
            lastActiveDate: new Date(),
        };

        // Saving the refresh token to the DB.
        await tokensRepository.create(device);

        return { accessToken, refreshToken };
    },

    // Checking user credentials and password hash for user login.
    async checkUserCredentials(
        loginOrEmail: string,
        password: string
    ): Promise<WithId<IUserDb> | null> {
        const user = await usersRepository.findByLoginOrEmail(loginOrEmail);
        if (!user) return null;

        // Checking the email confirmation.
        if (!user.emailConfirmation.isConfirmed) {
            return null;
        }

        // Checking the password.
        const isPassCorrect = await bcryptService.checkPassword(password, user.passwordHash);
        if (!isPassCorrect) return null;

        return user;
    },

    // Updating access and refresh tokens (Refresh Token Rotation).
    async refreshTokens(
        refreshToken: string
    ): Promise<{ accessToken: string, refreshToken: string } | null> {

        // Checking validation of JWT refresh token.
        const payload = await jwtService.verifyRefreshToken(refreshToken);
        if (!payload) return null;

        // Looking for a device in the DB.
        const isTokenExists = await tokensRepository.findByRefreshToken(refreshToken);
        if (!isTokenExists) return null;

        // Extracting deviceId from payload.
        const { userId, deviceId } = payload;

        // Creating new tokens;
        const newAccessToken = await jwtService.createAccessToken(userId);
        const newRefreshToken = await jwtService.createRefreshToken(userId, deviceId);

        // Calculate a new expiration date.
        const newExpireAt = new Date(Date.now() + SETTINGS.RT_TIME * 1000);

        // Updating existing record in the DB (not creating new record).
        await tokensRepository.updateToken(deviceId, newRefreshToken, newExpireAt);

        return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    },

    // Logout.
    async logout(refreshToken: string): Promise<boolean> {
        // Checking validation of JWT token.
        const payload = await jwtService.verifyRefreshToken(refreshToken);
        if (!payload) return false;

        // Looking for a token in the DB.
        const device = await tokensRepository.findByRefreshToken(refreshToken);
        if (!device) return false;

        // Deleting the device from the DB.
        return await tokensRepository.deleteByDeviceId(device.deviceId);
    },

    // Deleting all user devices expect current one.
    async deleteAllDevicesExpectCurrent(
        userId: string, currentDeviceId: string
    ): Promise<number> {
        return await tokensRepository.deleteAllExceptCurrent(userId, currentDeviceId);
    },

    // Deleting only one device.
    async deleteDevice(
        deviceId: string, userId: string
    ): Promise<{ success: boolean, error?: string }> {
        const device = await tokensRepository.findByDeviceId(deviceId);
        if (!device) return { success: false, error: 'Device not found' };
        // Checking that the device belongs to the current user.
        if (device.userId !== userId) return { success: false, error: 'Forbidden' };

        await tokensRepository.deleteByDeviceId(deviceId);
        return { success: true };
    },

    // Password recovery.
    async passwordRecovery(email: string): Promise<boolean> {
        const user = await usersRepository.findByEmail(email);
        if (!user) return false;

        const recoveryCode = randomUUID();
        const expirationDate = add(new Date(), { hours: 1, minutes: 30 });

        const isUpdated = await usersRepository.updateRecoveryCode(
            user._id.toString(),
            recoveryCode,
            expirationDate
        );

        if (!isUpdated) return false;

        nodemailerService.sendRecoveryCode(
            email,
            recoveryCode,
            emailExamples.passwordRecoveryEmail,
        ).catch((er) => console.error('Error in send email', er));

        return true;
    },

    // Change password.
    async newPassword(
        newPassword: string, recoveryCode: string
    ): Promise<{ success: boolean, error?: string}> {
        const user = await usersRepository.findByRecoveryCode(recoveryCode);
        if (!user) {
            return { success: false, error: 'Invalid recovery code' };
        }

        if (user.passwordRecovery.expirationDate < new Date()) {
            return { success: false, error: 'Recovery code is expired' };
        }

        const passwordHash = await bcryptService.generateHash(newPassword);
        await usersRepository.updatePassword(user._id.toString(), passwordHash);

        return { success: true };
    },
};
