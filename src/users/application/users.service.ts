import { WithId } from "mongodb";
import { usersRepository } from "../repositories/users.repository";
import { UsersAttributes } from "./dtos/users-attributes";
import { DeleteResult } from "../../core/types/update.delete.result";
import { bcryptService } from "../../auth/adapters/bcrypt.service";
import { IUserDb } from "../types/i-user-db";

export const usersService = {
    async create(dto: UsersAttributes): Promise<string> {
        // At first search existing login.
        const existingUserByLogin = await this.findByLogin(dto.login);
        if (existingUserByLogin) {
            throw new Error('Login already exists');
        }

        // At second search existing email.
        const existingUserByEmail = await this.findByEmail(dto.email);
        if (existingUserByEmail) {
            throw new Error('Email already exists');
        }

        // Generate hash of received password.
        const passwordHash = await bcryptService.generateHash(dto.password);

        const newUser: IUserDb = {
            login: dto.login,
            email: dto.email,
            passwordHash: passwordHash,
            createdAt: new Date(),
            emailConfirmation: {
                confirmationCode: '',
                expirationDate: new Date(),
                isConfirmed: true,
            },
            passwordRecovery: {
                recoveryCode: '',
                expirationDate: new Date(),
            },
        };

        return await usersRepository.create(newUser);
    },

    async delete(id: string): Promise<DeleteResult> {
        const isDeleted = await usersRepository.delete(id);
        return isDeleted ? { status: 'deleted' } : { status: 'not found' };
    },

    async findByLogin(login: string): Promise<WithId<IUserDb> | null> {
        return usersRepository.findByLogin(login);
    },

    async findByEmail(email: string): Promise<WithId<IUserDb> | null> {
        return usersRepository.findByEmail(email);
    },
};
