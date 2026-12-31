import { LikeDocument, LikeModel } from "../../comments/types/like.schema";
import { LikeStatus } from "../../comments/types/like-status";
import { LikeDbModel } from "../../comments/types/like-db.model";

export class LikesRepository {
    constructor(
        private likeModel: typeof LikeModel
    ) {}

    // Finding user's Like from only comment.
    async findLike(authorId: string, parentId: string): Promise<LikeDocument | null> {
        return this.likeModel.findOne({ authorId, parentId }).exec();
    }

    // Creating new Like.
    async createLike(
        authorId: string, parentId: string, status: LikeStatus
    ): Promise<string> {
        const newLike: LikeDbModel = {
            authorId,
            parentId,
            status,
            createdAt: new Date(),
        };
        const createdLike = await this.likeModel.create(newLike);
        return createdLike._id.toString();
    }

    // Update existing Like.
    async updateLike(
        authorId: string, parentId: string, newStatus: LikeStatus
    ): Promise<boolean> {
        const result = await this.likeModel.updateOne(
            { authorId, parentId },
            { $set: { status: newStatus } },
        );
        return result.modifiedCount > 0;
    }

    // Deleting Like (when status is 'None').
    async deleteLike(authorId: string, parentId: string): Promise<boolean> {
        const result = await this.likeModel.deleteOne({ authorId, parentId });
        return result.deletedCount > 0;
    }
}

export const likesRepository = new LikesRepository(LikeModel);
