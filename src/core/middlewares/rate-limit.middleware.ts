import { Request, Response, NextFunction } from "express";
import { HttpStatus } from "../types/http-statuses";

// Storage of attempts: key = "ip:endpoint", value = array of timestamps
const attempts = new Map<string, Date[]>();

// Clearing old records every 60 seconds, that the Map doesn't grow indefinitely.
setInterval(() => {
    const now = Date.now();
    for (const [key, timestamps] of attempts.entries()) {
        // Saving only attempts for the last 10 seconds.
        const recentAttempts = timestamps.filter((ts) => now - ts.getTime() < 10000);

        if (recentAttempts.length === 0) {
            attempts.delete(key); // Deleting record if it haven't active attempts.
        } else {
            attempts.set(key, recentAttempts); // Update array.
        }
    }
}, 60000); // Turn on every 60 seconds.

export const rateLimitMiddleware = (req: Request, res: Response, next: NextFunction) => {
    // Getting IP and endpoint.
    const ip = req.ip || "unknown";
    const endpoint = req.path;

    // Creating the key.
    const key = `${ip}:${endpoint}`;

    // Getting array of attempts (or creating an empty array).
    const timestamps = attempts.get(key) || [];

    // Setting a current time.
    const now = Date.now();

    // Saving only attempts for the last 10 seconds.
    const recentAttempts = timestamps.filter((ts) => now - ts.getTime() < 10000);

    // Checking the limit.
    if (recentAttempts.length >= 5) {
        return res.sendStatus(HttpStatus.TooManyRequests_429);
    }

    // Adding current attempt.
    recentAttempts.push(new Date());
    attempts.set(key, recentAttempts);

    next();
};
