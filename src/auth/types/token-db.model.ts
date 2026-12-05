// Payload for refresh token.
export type TokenDbModel = {
    userId: string;
    deviceId: string;
    refreshToken: string;
    ip: string;
    title: string;
    issuedAt: Date;
    expireAt: Date;
    lastActiveDate: Date;
};
