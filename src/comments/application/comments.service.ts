import { CommentAttributes } from "./dto/comment.attributes";
import { CommentsRepository } from "../repositories/comments.repository";
import { DeleteResult, UpdateResult } from "../../core/types/update.delete.result";
import { CommentModel, CommentType } from "../types/comment.schema";

export class CommentsService {
    constructor(
        private commentsRepository: CommentsRepository
    ) {}

    async create(
        dto: CommentAttributes, postId: string, userId: string, userLogin: string
    ): Promise<string> {
        const newComment: Omit<CommentType, 'likesCount' | 'dislikesCount'> = {
            postId,
            content: dto.content,
            userId: userId,
            userLogin: userLogin,
            createdAt: new Date(),
        };
        return await this.commentsRepository.create(newComment);
    }

    async update(id: string, dto: CommentAttributes): Promise<UpdateResult> {
        const isUpdated = await this.commentsRepository.update(id, dto);
        return isUpdated ? { status: 'updated' } : { status: 'not found' };
    }

    async delete(id: string): Promise<DeleteResult> {
        const isDeleted = await this.commentsRepository.delete(id);
        return isDeleted ? { status: 'deleted' } : { status: 'not found' };
    }
}

export const commentsService = new CommentsService(
    new CommentsRepository(CommentModel)
);
