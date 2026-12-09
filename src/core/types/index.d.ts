import { IdType } from "./id";

// Creating 'user' property for Request.
declare global {
    declare namespace Express {
        export interface Request {
            user: IdType & { deviceId?: string } | undefined;
        }
    }
}
