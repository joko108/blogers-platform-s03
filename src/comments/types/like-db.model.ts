import { LikeStatus } from "./like-status";

export type LikeDbModel = {
    createdAt: Date;
    status: LikeStatus;
    authorId: string;
    parentId: string;
};
