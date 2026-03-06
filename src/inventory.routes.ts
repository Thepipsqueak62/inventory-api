import { db } from "./db";
import { auth, AuthRequest } from "./auth";
import { InventoryItemRow } from "./types";
import { Express, Response } from "express";
import { Server } from "socket.io";

export function inventoryRoutes(app: Express, io: Server) {

    app.get("/api/inventory", auth, (_: AuthRequest, res: Response) => {
        db.all<InventoryItemRow[]>(
            "SELECT * FROM inventory_items",
            (_, rows) => res.json(rows)
        );
    });



    // Delete inventory item
    app.delete("/api/inventory/:id", auth, (req: AuthRequest, res: Response) => {
        const itemId = Number(req.params.id);
        if (isNaN(itemId)) return res.status(400).json({ error: "Invalid item ID" });

        // Delete item
        db.run("DELETE FROM inventory_items WHERE id = ?", [itemId], function (err) {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: "Database error" });
            }

            // Log deletion event
            db.run(
                "INSERT INTO inventory_events (item_id, user, action, amount) VALUES (?, ?, ?, ?)",
                [itemId, req.user!.username, "DELETE", 0]
            );

            // Notify all clients via Socket.IO
            io.emit("inventory_deleted", { id: itemId });

            res.json({ success: true, id: itemId });
        });
    });


    app.post("/api/inventory", auth, (req: AuthRequest, res: Response) => {
        const { sku, name, quantity, location } = req.body;

        db.run(
            "INSERT INTO inventory_items (sku, name, quantity, location) VALUES (?, ?, ?, ?)",
            [sku, name, quantity, location],
            function (err) {
                if (err) return res.status(500).json({ error: "DB error" });
                const newItem = { id: this.lastID, sku, name, quantity, location };
                io.emit("inventory_updated", newItem);
                res.json({ success: true, item: newItem });
            }
        );
    });

    app.patch("/api/inventory/:id", auth, (req: AuthRequest, res: Response) => {
        const { delta } = req.body;

        db.get<InventoryItemRow>(
            "SELECT * FROM inventory_items WHERE id = ?",
            [req.params.id],
            (_, item) => {
                if (!item) return res.sendStatus(404);
                const newQty = item.quantity + delta;

                db.run(
                    "UPDATE inventory_items SET quantity = ?, updated_at=CURRENT_TIMESTAMP WHERE id = ?",
                    [newQty, item.id],
                    (err) => {
                        if (err) return res.status(500).json({ error: "DB error" });
                        io.emit("inventory_updated", { id: item.id, quantity: newQty });
                        res.json({ id: item.id, quantity: newQty });
                    }
                );
            }
        );
    });
}
