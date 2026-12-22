import { ObjectId, WithId } from "mongodb";
import { userCollection } from "../../db/collections";
import { IUserDb } from "../types/i-user-db";

export const usersRepository = {

    async findById(id: string): Promise<WithId<IUserDb> | null> {
        return userCollection.findOne({ _id: new ObjectId(id) });
    },

    async create(newUser: IUserDb): Promise<string> {
        const insertResult = await userCollection.insertOne({ ...newUser });
        return insertResult.insertedId.toString();
    },

    async delete(id: string): Promise<boolean> {
        const deleteResult = await userCollection.deleteOne({
           _id: new ObjectId(id)
        });
        return deleteResult.deletedCount > 0;
    },

    async findByLoginOrEmail(loginOrEmail: string): Promise<WithId<IUserDb> | null> {
        return await userCollection.findOne({
            $or: [{ login: loginOrEmail }, { email: loginOrEmail }],
        });
    },

    async findByLogin(login: string): Promise<WithId<IUserDb> | null> {
        return await userCollection.findOne({ login });
    },

    async findByEmail(email: string): Promise<WithId<IUserDb> | null> {
        return await userCollection.findOne({ email });
    },

    async doesExistByLoginOrEmail(login: string, email: string): Promise<boolean> {
        const user = await userCollection.findOne({ $or: [{ email }, { login }] });
        return !!user;
    },

    async findByConfirmationCode(code: string): Promise<WithId<IUserDb> | null> {
        return await userCollection.findOne({ "emailConfirmation.confirmationCode": code });
    },

    async confirmEmail(userId: string): Promise<boolean> {
        const result = await userCollection.updateOne(
            { _id: new ObjectId(userId) },
            { $set: { "emailConfirmation.isConfirmed": true} },
        );
        return result.modifiedCount === 1;
    },

    async updateConfirmationCode(
        userId: string,
        newCode: string,
        newExpirationDate: Date
    ): Promise<boolean> {
        const result = await userCollection.updateOne(
            { _id: new ObjectId(userId) },
            {
                $set: {
                    "emailConfirmation.confirmationCode": newCode,
                    "emailConfirmation.expirationDate": newExpirationDate,
                },
            }
        );
        return result.modifiedCount === 1;
    },

    async updateRecoveryCode(
        userId: string,
        recoveryCode: string,
        expirationDate: Date
    ): Promise<boolean> {
        const result = await userCollection.updateOne(
            { _id: new ObjectId(userId) },
            {
                $set: {
                    "passwordRecovery.recoveryCode": recoveryCode,
                    "passwordRecovery.expirationDate": expirationDate,
                },
            }
        );
        return result.modifiedCount === 1;
    },

    async findByRecoveryCode(code: string): Promise<WithId<IUserDb> | null> {
        return await userCollection.findOne({ "passwordRecovery.recoveryCode": code });
    },

    async updatePassword(userId: string, password: string): Promise<boolean> {
        const isUpdated = await userCollection.updateOne(
            { _id: new ObjectId(userId) },
            {
                $set: { passwordHash: password },
            },
        );
        return isUpdated.modifiedCount === 1;
    },
};
