// Raw model of comment.
export type Comment = {
    postId: string;
    content: string;
    userId: string;
    userLogin: string;
    createdAt: Date;
    likesCount: number;
    dislikesCount: number;
};
