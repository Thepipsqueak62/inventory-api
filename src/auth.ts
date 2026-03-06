import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";

export const JWT_SECRET = "DEV_SECRET_CHANGE_ME";

export interface AuthRequest extends Request {
    user?: { username: string; role: string };
}

export function auth(req: AuthRequest, res: Response, next: NextFunction) {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.sendStatus(401);

    try {
        req.user = jwt.verify(token, JWT_SECRET) as { username: string; role: string };
        next();
    } catch {
        res.sendStatus(401);
    }
}
