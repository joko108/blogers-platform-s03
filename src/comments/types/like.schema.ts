import { Schema, model, HydratedDocument } from "mongoose";
import { LikeStatus } from "./like-status";
import { LikeDbModel } from "./like-db.model";

const LikeSchema = new Schema<LikeDbModel>({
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

export type LikeDocument = HydratedDocument<LikeDbModel>;
export const LikeModel = model<LikeDbModel>('Like', LikeSchema);
