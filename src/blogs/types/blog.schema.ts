import { Schema, model, HydratedDocument } from "mongoose"
import { Blog } from "./blog";

const BlogSchema = new Schema<Blog>({
    name: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    websiteUrl: {
        type: String,
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now(),
    },
    isMembership: {
        type: Boolean,
        default: false,
    },
});

export type BlogDocument = HydratedDocument<Blog>;
export const BlogModel = model<Blog>('Blog', BlogSchema);
