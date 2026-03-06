export interface UserRow {
    id: number;
    username: string;
    password_hash: string;
    role: string;
}

export interface InventoryItemRow {
    id: number;
    sku: string;
    name: string;
    quantity: number;
    location: string;
    updated_at: string;
}
