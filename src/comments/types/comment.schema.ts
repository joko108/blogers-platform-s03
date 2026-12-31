import { Schema, model, HydratedDocument } from "mongoose";
import { Comment } from "./comment";

const CommentSchema = new Schema<Comment>({
    postId: { type: String, required: true },
    content: { type: String, required: true },
    userId: { type: String, required: true },
    userLogin: { type: String, required: true },
    createdAt: { type: Date, required: true, default: Date.now },
    likesCount: { type: Number, required: true, default: 0 },
    dislikesCount: { type: Number, required: true, default: 0 },
});

export type CommentDocument = HydratedDocument<Comment>;
export const CommentModel = model<Comment>('Comment', CommentSchema);
