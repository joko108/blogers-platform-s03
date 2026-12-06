import { IdType } from "./id";

// Creating user property to Request.
declare global {
    declare namespace Express {
        export interface Request {
            user: IdType & { deviceId?: string } | undefined;
        }
    }
}
