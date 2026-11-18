export type TokenDbModel = {
    userId: string;
    refreshToken: string;
    issuedAt: Date;
    isRevoked: boolean;
};
