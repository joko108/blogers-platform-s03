import jwt from 'jsonwebtoken';
import { SETTINGS } from "../../settings/config";

export const jwtService = {
    // Creating Access token.
    async createAccessToken(userId: string): Promise<string> {
        return jwt.sign({ userId }, SETTINGS.AC_SECRET, { expiresIn: SETTINGS.AC_TIME });
    },

    // Creating Refresh token.
    async createRefreshToken(userId: string, deviceId: string): Promise<string> {
        return jwt.sign({ userId, deviceId }, SETTINGS.RT_SECRET, { expiresIn: SETTINGS.RT_TIME });
    },

    // Checking Access token.
    async verifyAccessToken(token: string): Promise<{ userId: string } | null> {
        try {
            return jwt.verify(token, SETTINGS.AC_SECRET) as { userId: string };
        } catch (error) {
            console.error('Access token verify some error');
            return null;
        }
    },

    // Checking Refresh token.
    async verifyRefreshToken(
        token: string
    ): Promise<{ userId: string, deviceId: string } | null> {
        try {
            return jwt.verify(token, SETTINGS.RT_SECRET) as { userId: string, deviceId: string };
        } catch (error) {
            console.error('Refresh token verify some error');
            return null;
        }
    },
};
