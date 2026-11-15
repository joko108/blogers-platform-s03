import { WithId } from "mongodb";
import { MeViewModel } from "../../types/me-view-model";
import { IUserDb } from "../../../users/types/i-user-db";

export const mapToMeViewModelUtils = (user: WithId<IUserDb>): MeViewModel => {
    return {
        email: user.email,
        login: user.login,
        userId: user._id.toString(),
    };
};
