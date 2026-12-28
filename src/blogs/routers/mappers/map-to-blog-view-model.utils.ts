import { BlogViewModel } from '../../types/blog-view-model';
import { BlogDocument } from "../../types/blog.schema";

// Transform document of blog from database to view-model for the answer via API.
export const mapToBlogViewModelUtils = (blog: BlogDocument): BlogViewModel => {
    return {
        id: blog._id.toString(),
        name: blog.name,
        description: blog.description,
        websiteUrl: blog.websiteUrl,
        createdAt: blog.createdAt,
        isMembership: blog.isMembership,
    };
};
