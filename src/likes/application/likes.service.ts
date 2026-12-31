import { LikesRepository } from "../repositories/likes.repository";
import { LikeModel } from "../types/like.schema";
import { CommentsRepository } from "../../comments/repositories/comments.repository";
import { CommentModel } from "../../comments/types/comment.schema";
import { CommentsQueryRepository } from "../../comments/repositories/comments.query.repository";
import { LikeStatus } from "../types/like-status";

export class LikesService {
    constructor(
        private likesRepository: LikesRepository,
        private commentsRepository: CommentsRepository,
        private commentsQueryRepository: CommentsQueryRepository,
    ) {}

    // Updating 'Like' status of comment.
    async updateLikeStatus(
        commentId: string, userId: string, newStatus: LikeStatus
    ): Promise<boolean> {
        // Check that the comment exists.
        const comment = await this.commentsQueryRepository.findById(commentId);
        if (!comment) {
            throw new Error('Comment not found');
        }

        // Find existing 'Like' to comment.
        const existingLike = await this.likesRepository.findLike(userId, commentId);

        // Get the current counters.
        let likesCount = comment.likesCount;
        let dislikeCount = comment.dislikesCount;

        // If 'Like' doesn't exist yet.
        if (!existingLike) {
            // If user wanna get the 'None', when 'Like' is nothing.
            if (newStatus === LikeStatus.None) {
                return true;
            }

            // Create new record in likes collection.
            await this.likesRepository.createLike(userId, commentId, newStatus);

            // Update counter depending on the new status.
            if (newStatus === LikeStatus.Like) {
                likesCount += 1;
            } else if (newStatus === LikeStatus.Dislike) {
                dislikeCount += 1;
            }
        // If 'Like' exists.
        } else {
            // If status doesn't change.
            if (existingLike.status === newStatus) {
                return true;
            }

            // If user wanna cancel 'Like'.
            if (newStatus === LikeStatus.None) {
                // Deleting record of 'Like'.
                await this.likesRepository.deleteLike(userId, commentId);
                // Reducing the counters.
                if (existingLike.status === LikeStatus.Like) {
                    likesCount -= 1;
                } else if (existingLike.status === LikeStatus.Dislike) {
                    dislikeCount -= 1;
                }
            } else {
                // If user change the status ('Like' -> 'Dislike').
                await this.likesRepository.updateLike(userId, commentId, newStatus);

                // At first reduce the counter.
                if (existingLike.status === LikeStatus.Like) {
                    likesCount -= 1;
                } else if (existingLike.status === LikeStatus.Dislike) {
                    dislikeCount -= 1;
                }

                // Then increase the counter of the new status.
                if (newStatus === LikeStatus.Like) {
                    likesCount += 1;
                } else if (newStatus === LikeStatus.Dislike) {
                    dislikeCount += 1;
                }
            }
        }
        // Save updating counters at the comment.
        await this.commentsRepository.updateLikeCount(commentId, likesCount, dislikeCount);

        return true;
    }
}

export const likesService = new LikesService(
    new LikesRepository(LikeModel),
    new CommentsRepository(CommentModel),
    new CommentsQueryRepository(CommentModel)
);
