import { usersRepository } from "../../users/repositories/users.repository";
import { bcryptService } from "../adapters/bcrypt.service";
import { jwtService } from "../adapters/jwt.service";
import { WithId } from "mongodb";
import { IUserDb } from "../../users/types/i-user-db";
import { randomUUID } from "node:crypto";
import { add } from "date-fns/add";
import { nodemailerService } from "../adapters/nodemailer.service";
import { emailExamples } from "../adapters/emailExpamples";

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

        // Update data in DB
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
    ): Promise<{ accessToken: string } | null> {
        const user = await this.checkUserCredentials(loginOrEmail, password);
        if (!user) {
            return null;
        }

        const accessToken = await jwtService.createToken(user._id.toString());
        return { accessToken: accessToken };
    },

    async checkUserCredentials(
        loginOrEmail: string,
        password: string
    ): Promise<WithId<IUserDb> | null> {
        const user = await usersRepository.findByLoginOrEmail(loginOrEmail);
        if (!user) return null;

        const isPassCorrect = await bcryptService.checkPassword(password, user.passwordHash);
        if (!isPassCorrect) return null;

        return user;
    },
};
