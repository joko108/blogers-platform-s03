import { TokenDbModel } from "../types/token-db.model";
import { tokensCollection } from "../../db/collections";

export const tokensRepository = {

    // Create device if user login.
    async create(device: TokenDbModel): Promise<string> {
        const result = await tokensCollection.insertOne(device);
        return result.insertedId.toString();
    },

    // Find device by refresh token.
    async findByRefreshToken(refreshToken: string): Promise<TokenDbModel | null> {
        return await tokensCollection.findOne({ refreshToken });
    },

    // Find device by id (for delete device by id).
    async findByDeviceId(deviceId: string): Promise<TokenDbModel | null> {
        return await tokensCollection.findOne({ deviceId });
    },

    // Get list of the user's active devices.
    async findActiveByUserId(userId: string): Promise<TokenDbModel[]> {
        return await tokensCollection
            .find({
                userId,
                expireAt: { $gt: new Date() },  // Only not rotten (when expire date > current date).
            })
            .toArray();
    },

    // Update token when refresh (rotation).
    // Change 'refreshToken', 'expireAt' and 'lastActiveDate'.
    async updateToken(
        deviceId: string,
        newRefreshToken: string,
        newExpireDate: Date
    ): Promise<boolean> {
        const result = await tokensCollection.updateOne(
            { deviceId },
            {
                $set: {
                    refreshToken: newRefreshToken,
                    expireAt: newExpireDate,
                    lastActiveDate: new Date(),
                },
            }
        );
        return result.modifiedCount === 1;
    },

    // Delete one device by deviceId.
    async deleteByDeviceId(deviceId: string): Promise<boolean> {
        const result = await tokensCollection.deleteOne({ deviceId });
        return result.deletedCount === 1;
    },

    // Delete all device expect current one.
    async deleteAllExceptCurrent(userId: string, currentDeviceId: string): Promise<number> {
        const result = await tokensCollection.deleteMany({
            userId,
            deviceId: { $ne: currentDeviceId },  // 'not equal'
        });
        return result.deletedCount;
    },
};
