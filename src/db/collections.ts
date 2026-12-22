import { Collection, Db } from "mongodb";
import { Blog } from "../blogs/types/blog";
import { Post } from "../posts/types/post";
import { Comment } from "../comments/types/comment";
import { IUserDb } from "../users/types/i-user-db";
import { TokenDbModel } from "../auth/types/token-db.model";
import { AttemptDbModel } from "../auth/types/attempt-db-model";

// Names of the collections.
export const BLOG_COLLECTION_NAME = 'blogs';
export const POST_COLLECTION_NAME = 'posts';
export const USER_COLLECTION_NAME = 'users';
export const COMMENT_COLLECTION_NAME = 'comments';
export const TOKEN_COLLECTION_NAME = 'tokens';
export const ATTEMPTS_COLLECTION_NAME = 'attempts';

// Define and classify collections before they are created.
export let blogCollection: Collection<Blog>;
export let postCollection: Collection<Post>;
export let userCollection: Collection<IUserDb>;
export let commentsCollection: Collection<Comment>;
export let tokensCollection: Collection<TokenDbModel>;
export let attemptsCollection: Collection<AttemptDbModel>;

// Init collections.
export const initCollections = (db: Db): void => {
    blogCollection = db.collection<Blog>(BLOG_COLLECTION_NAME);
    postCollection = db.collection<Post>(POST_COLLECTION_NAME);
    userCollection = db.collection<IUserDb>(USER_COLLECTION_NAME);
    commentsCollection = db.collection<Comment>(COMMENT_COLLECTION_NAME);
    tokensCollection = db.collection<TokenDbModel>(TOKEN_COLLECTION_NAME);
    attemptsCollection = db.collection<AttemptDbModel>(ATTEMPTS_COLLECTION_NAME);

    // For checking unique of values.
    userCollection.createIndex({ login: 1 }, { unique: true });
    userCollection.createIndex({ email: 1 }, { unique: true });
};

// Return all collections (for tests).
export const getAllCollections = (): Collection<any>[] => {
    return [
        blogCollection,
        postCollection,
        userCollection,
        commentsCollection,
        tokensCollection,
        attemptsCollection
    ];
};
