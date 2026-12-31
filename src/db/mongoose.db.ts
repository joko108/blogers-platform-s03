import mongoose from "mongoose";
import { SETTINGS } from "../settings/config";

// Connection to DB by mongoose.
export const runMongoose = async (url: string): Promise<void> => {
    try {
        await mongoose.connect(`${url}/${SETTINGS.DB_NAME}`);
        console.log('✅Connected to the database via Mongoose');
    } catch (err) {
        throw new Error(`❌Mongoose database not connected: ${err}`);
    }
};

// Disconnect (need to the tests).
export const stopMongoose = async (): Promise<void> => {
    await mongoose.disconnect();
};
