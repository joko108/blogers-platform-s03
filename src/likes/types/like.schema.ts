import { Schema, model, HydratedDocument, InferSchemaType } from "mongoose";
import { LikeStatus } from "./like-status";

const LikeSchema = new Schema({
    createdAt: { type: Date, required: true, default: Date.now },
    status: {
        type: String,
        enum: Object.values(LikeStatus),
        required: true,
    },
    authorId: { type: String, required: true },
    parentId: { type: String, required: true },
});

// Unique index that the user can have only one record to comment.
// He can't like/dislike twice to one comment.
LikeSchema.index({ authorId: 1, parentId: 1 }, { unique: true });

export type LikeType = InferSchemaType<typeof LikeSchema>
export type LikeDocument = HydratedDocument<LikeType>;
export const LikeModel = model<LikeType>('Like', LikeSchema);
