import { TokenDbModel } from "../types/tokenDbModel";
import { tokensCollection } from "../../db/collections";

export const tokensRepository = {
    async create(userId: string, refreshToken: string): Promise<string> {
        const newToken: TokenDbModel = {
            userId: userId,
            refreshToken: refreshToken,
            issuedAt: new Date(),
            isRevoked: false,
        };
        const result = await tokensCollection.insertOne(newToken);
        return result.insertedId.toString();
    },

    async findByRefreshToken(refreshToken: string): Promise<TokenDbModel | null> {
        return await tokensCollection.findOne({ refreshToken });
    },

    async revokeToken(refreshToken: string): Promise<boolean> {
        const result = await tokensCollection.updateOne(
            { refreshToken },
            { $set: { isRevoked: true } },
        );
        return result.modifiedCount === 1;
    },

    async revokeAllUserTokens(userId: string): Promise<number> {
        const result = await tokensCollection.updateMany(
            { userId },
            { $set: { isRevoked: true } },
        );
        return result.modifiedCount;
    },
};