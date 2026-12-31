import { CommentAttributes } from "../application/dto/comment.attributes";
import { CommentDocument, CommentModel, CommentType } from "../types/comment.schema";

export class CommentsRepository {
    constructor(
        private commentModel: typeof CommentModel
    ) {}

    // Finding comment.
    async findById(id: string): Promise<CommentDocument | null> {
        return this.commentModel.findById(id).exec()
    }

    // Creating new comment.
    async create(newComment: Omit<CommentType, 'likesCount' | 'dislikesCount'>): Promise<string> {
        const createdComment = await this.commentModel.create(newComment);
        return createdComment._id.toString();
    }

    // Updating comment (only content).
    async update(id: string, dto: CommentAttributes): Promise<boolean> {
        const result = await this.commentModel.updateOne(
            { _id: id },
            { $set: dto },
        );
        return result.modifiedCount > 0;
    }

    // Deleting comment.
    async delete(id: string): Promise<boolean> {
        const result = await this.commentModel.deleteOne({ _id: id });
        return result.deletedCount > 0;
    }

    // Updating like/dislike counters.
    async updateLikeCount(
        id: string, likesCount: number, dislikesCount: number
    ): Promise<boolean> {
        const result = await this.commentModel.updateOne(
            { _id: id },
            { $set: { likesCount, dislikesCount } },
        );
        return result.modifiedCount > 0;
    }
}

export const commentsRepository = new CommentsRepository(CommentModel);
