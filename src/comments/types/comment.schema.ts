import { Schema, model, HydratedDocument, InferSchemaType } from "mongoose";

const CommentSchema = new Schema({
    postId: { type: String, required: true },
    content: { type: String, required: true },
    userId: { type: String, required: true },
    userLogin: { type: String, required: true },
    createdAt: { type: Date, required: true, default: Date.now },
    likesCount: { type: Number, required: true, default: 0 },
    dislikesCount: { type: Number, required: true, default: 0 },
});

export type CommentType = InferSchemaType<typeof CommentSchema>;
export type CommentDocument = HydratedDocument<CommentType>;
export const CommentModel = model<CommentType>('Comment', CommentSchema);
