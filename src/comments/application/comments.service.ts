import { CommentAttributes } from "./dto/comment.attributes";
import { commentsRepository } from "../repositories/comments.repository";
import { DeleteResult, UpdateResult } from "../../core/types/update.delete.result";
import { CommentType } from "../types/comment.schema";

export const commentsService = {
    async create(dto: CommentAttributes, postId: string, userId: string, userLogin: string): Promise<string> {
        const newComment: Omit<CommentType, 'likesCount' | 'dislikesCount'> = {
            postId,
            content: dto.content,
            userId: userId,
            userLogin: userLogin,
            createdAt: new Date(),
        };
        return await commentsRepository.create(newComment);
    },

    async update(id: string, dto: CommentAttributes): Promise<UpdateResult> {
        const isUpdated = await commentsRepository.update(id, dto);
        return isUpdated ? { status: 'updated' } : { status: 'not found' };
    },

    async delete(id: string): Promise<DeleteResult> {
        const isDeleted = await commentsRepository.delete(id);
        return isDeleted ? { status: 'deleted' } : { status: 'not found' };
    }
};
