import jwt from 'jsonwebtoken';
import { SETTINGS } from "../../settings/config";

export const jwtService = {
    // Create Access token.
    async createAccessToken(userId: string): Promise<string> {
        return jwt.sign({ userId }, SETTINGS.AC_SECRET, { expiresIn: SETTINGS.AC_TIME });
    },

    // Create Refresh token.
    async createRefreshToken(userId: string, tokenId: string): Promise<string> {
        return jwt.sign({ userId, tokenId }, SETTINGS.RT_SECRET, { expiresIn: SETTINGS.RT_TIME });
    },

    // Check access token.
    async verifyAccessToken(token: string): Promise<{ userId: string } | null> {
        try {
            return jwt.verify(token, SETTINGS.AC_SECRET) as { userId: string };
        } catch (error) {
            console.error('Access token verify some error');
            return null;
        }
    },

    // Check refresh token.
    async verifyRefreshToken(
        toker: string
    ): Promise<{ userId: string, tokenId: string } | null> {
        try {
            return jwt.verify(toker, SETTINGS.RT_SECRET) as { userId: string, tokenId: string };
        } catch (error) {
            console.error('Refresh token verify some error');
            return null;
        }
    },
};
