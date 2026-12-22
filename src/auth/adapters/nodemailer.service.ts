import nodemailer from "nodemailer";
import { SETTINGS } from "../../settings/config";

export const nodemailerService = {
    async sendEmail(
        email: string, code: string, template: (code: string) => string
    ): Promise<boolean> {
        let transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: SETTINGS.EMAIL,
                pass: SETTINGS.EMAIL_PASS,
            },
        });

        let info = await transporter.sendMail({
            from: 'autotest test',
            to: email,
            subject: 'register',
            html: template(code),
        });

        return !!info;
    },

    async sendRecoveryCode(
        email: string, code: string, template: (code: string) => string
    ): Promise<boolean> {
        let transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: SETTINGS.EMAIL,
                pass: SETTINGS.EMAIL_PASS,
            },
        });

        let info = await transporter.sendMail({
            from: 'autotest test',
            to: email,
            subject: 'recovery password',
            html: template(code),
        });

        return !!info;
    },
};
