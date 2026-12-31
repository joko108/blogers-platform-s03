import { CommentsQueryInput } from "../router/input/comments-query.input";
import { CommentDocument, CommentModel } from "../types/comment.schema";

export class CommentsQueryRepository {
    constructor(
        private commentModel: typeof CommentModel
    ) {}

    // Finding many comments by postId.
    async findManyByPostId(
        postId: string,
        queryDto: CommentsQueryInput
    ): Promise<{ items: CommentDocument[], totalCount: number }> {
        const { pageNumber, pageSize, sortBy, sortDirection } = queryDto;
        const skip = (pageNumber - 1) * pageSize;

        const filter = { postId };

        const items = await this.commentModel
            .find(filter)
            .sort({ [sortBy]: sortDirection })
            .skip(skip)
            .limit(pageSize)
            .exec();

        const totalCount = await this.commentModel.countDocuments(filter);

        return { items, totalCount };
    }

    // Finding only one comment.
    async findById(id: string): Promise<CommentDocument | null> {
        return this.commentModel.findOne({ _id: id });
    }
}

export const commentsQueryRepository = new CommentsQueryRepository(CommentModel);
