import { WithId } from "mongodb";
import { UserViewModel } from "../../types/user-view-model";
import { IUserDb } from "../../types/i-user-db";

export const mapToUserViewModel = (dto: WithId<IUserDb>): UserViewModel => {
    return {
        id: dto._id.toString(),
        login: dto.login,
        email: dto.email,
        createdAt: dto.createdAt,
    };
};
