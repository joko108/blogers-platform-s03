import { BlogModel, BlogDocument } from "../types/blog.schema";
import { Blog } from "../types/blog";
import { BlogQueryInput } from "../routers/input/blog-query.input";

export class BlogsRepository {
    constructor(
        private blogModel: typeof BlogModel
    ) {}

    async findMany(
        queryDto: BlogQueryInput
    ): Promise<{ items: BlogDocument[]; totalCount: number }> {
        const {
            pageNumber,
            pageSize,
            sortBy,
            sortDirection,
            searchNameTerm,
        } = queryDto;

        const skip = (pageNumber - 1) * pageSize;
        const filter: any = {};

        if (searchNameTerm) {
            filter.$or = [];
            filter.$or.push({ name: { $regex: searchNameTerm, $options: 'i' } });
        }

        const items = await this.blogModel
            .find(filter)
            .sort({ [sortBy]: sortDirection })
            .skip(skip)
            .limit(pageSize);

        const totalCount = await this.blogModel.countDocuments(filter);
        return { items, totalCount };
    }

    async findById(id: string): Promise<BlogDocument | null> {
        return this.blogModel.findById(id);
    }

    async create(newBlog: Omit<Blog, 'createdAt' | 'isMembership'>): Promise<string> {
        const createdBlog = await this.blogModel.create(newBlog);
        return createdBlog._id.toString();
    }

    // Accept the domain document without 'createdAt', the mapper from handler adds it.
    // Return 'true' if blog is found and update, else 'false'.
    async update(
        id: string,
        blog: Omit<Blog, 'createdAt' | 'isMembership'>
    ): Promise<boolean> {
        const result = await this.blogModel.updateOne(
            { _id: id },
            { $set: blog },
        );
        return result.modifiedCount > 0;
    }

    // Return 'true' if blog is found and delete, else 'false'.
    async delete(id: string): Promise<boolean> {
        const result = await this.blogModel.deleteOne({ _id: id });
        return result.deletedCount > 0;
    }
}

export const blogsRepository = new BlogsRepository(BlogModel);
