export type AssetStatus = "Assigned" | "Available" | "Maintenance" | "Retired";

export type AssetHistory = {
    type: string;
    detail: string;
    date: string;
};

export type Asset = {
    id: string;
    name: string;
    name_ar: string;
    category: string;
    model: string;
    serial: string;
    brand: string | null;
    status: AssetStatus;
    assignee: string | null;
    employee_id: string | null;
    employee_name: string | null;
    location: string;
    purchase_date: string;
    purchase_cost: string;
    warranty_until: string;
    condition: string;
    allocation_date: string;
    history: AssetHistory[];
};
