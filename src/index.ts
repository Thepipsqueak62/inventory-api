import express from "express";
import http from "http";
import cors from "cors";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { Server } from "socket.io";
import { db } from "./db";
import { inventoryRoutes } from "./inventory.routes";
import { JWT_SECRET } from "./auth";
import { UserRow } from "./types";

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(cors());
app.use(express.json());

// Signup
app.post("/api/signup", async (req, res) => {
    const hash = await bcrypt.hash(req.body.password, 10);
    db.run(
        "INSERT INTO users (username, password_hash) VALUES (?, ?)",
        [req.body.username, hash],
        () => res.json({ ok: true })
    );
});

// Signin
app.post("/api/signin", (req, res) => {
    db.get<UserRow>(
        "SELECT * FROM users WHERE username = ?",
        [req.body.username],
        async (_, user) => {
            if (!user) return res.sendStatus(401);
            const ok = await bcrypt.compare(req.body.password, user.password_hash);
            if (!ok) return res.sendStatus(401);
            const token = jwt.sign({ username: user.username, role: user.role }, JWT_SECRET);
            res.json({ token });
        }
    );
});

inventoryRoutes(app, io);

io.on("connection", () => console.log("Socket connected"));

server.listen(3001, () => console.log("Server running on 3001"));
