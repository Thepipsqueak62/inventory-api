import sqlite3 from "sqlite3";

export const db = new sqlite3.Database("inventory.db");

// USERS
db.run(`CREATE TABLE IF NOT EXISTS users (
                                             id INTEGER PRIMARY KEY AUTOINCREMENT,
                                             username TEXT UNIQUE,
                                             password_hash TEXT,
                                             role TEXT DEFAULT 'staff'
        )`);

// INVENTORY
db.run(`CREATE TABLE IF NOT EXISTS inventory_items (
                                                       id INTEGER PRIMARY KEY AUTOINCREMENT,
                                                       sku TEXT UNIQUE,
                                                       name TEXT,
                                                       quantity INTEGER DEFAULT 0,
                                                       location TEXT,
                                                       updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);
