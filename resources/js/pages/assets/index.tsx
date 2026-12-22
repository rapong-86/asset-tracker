import { Form, Head, Link, router, usePage } from "@inertiajs/react";
import {
    ChevronDown,
    Columns3,
    Filter,
    GripVertical,
    Plus,
    QrCode,
    Search,
    ArrowDownAZ,
    ArrowUpAZ,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Html5Qrcode, Html5QrcodeScannerState } from "html5-qrcode";
import { AssetStatus } from "@/components/asset-status";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import InputError from "@/components/input-error";
import { index as assetsIndex, show as assetShow } from "@/routes/assets";
import type { Asset, AssetStatus as AssetStatusType } from "@/types/asset";

const statuses: Array<"All" | AssetStatusType> = [
    "All",
    "Assigned",
    "Available",
    "Maintenance",
    "Retired",
];

type ColumnKey =
    | "name"
    | "name_ar"
    | "category"
    | "serial"
    | "brand"
    | "purchase_cost"
    | "purchase_date"
    | "location"
    | "warranty_until"
    | "condition"
    | "assignee"
    | "allocation_date"
    | "status";

const columns: Array<{ key: ColumnKey; label: string }> = [
    { key: "name", label: "Asset name" },
    { key: "name_ar", label: "Arabic name" },
    { key: "category", label: "Asset type" },
    { key: "serial", label: "Serial number" },
    { key: "brand", label: "Brand" },
    { key: "purchase_cost", label: "Purchase cost" },
    { key: "purchase_date", label: "Purchase date" },
    { key: "location", label: "Location" },
    { key: "warranty_until", label: "Warranty end" },
    { key: "condition", label: "Description" },
    { key: "assignee", label: "Employee" },
    { key: "allocation_date", label: "Allocation date" },
    { key: "status", label: "Status" },
];

const defaultVisibleColumns: ColumnKey[] = [
    "name",
    "category",
    "serial",
    "brand",
    "location",
    "assignee",
    "allocation_date",
    "status",
];

const columnKeys = columns.map((column) => column.key);

async function stopAndClearScanner(scanner: Html5Qrcode): Promise<void> {
    try {
        if (scanner.getState() !== Html5QrcodeScannerState.NOT_STARTED) {
            await scanner.stop();
        }
    } catch (error: unknown) {
        console.error("Could not stop the asset QR camera.", error);
        return;
    }

    if (scanner.getState() !== Html5QrcodeScannerState.NOT_STARTED) {
        return;
    }

    try {
        scanner.clear();
    } catch (error: unknown) {
        console.error("Could not clear the asset QR camera.", error);
    }
}

function normalizeColumnOrder(value: unknown): ColumnKey[] {
    if (!Array.isArray(value)) {
        return [
            "name",
            "category",
            "serial",
            "brand",
            ...columns
                .map((column) => column.key)
                .filter((key) => !["name", "category", "serial", "brand"].includes(key)),
        ];
    }

    const validKeys = value.filter(
        (key): key is ColumnKey => typeof key === "string" && columnKeys.includes(key as ColumnKey),
    );

    return [...new Set([...validKeys, ...columns.map((column) => column.key)])];
}

function normalizeVisibleColumns(value: unknown): ColumnKey[] {
    if (!Array.isArray(value)) {
        return defaultVisibleColumns;
    }

    return value.filter(
        (key): key is ColumnKey => typeof key === "string" && columnKeys.includes(key as ColumnKey),
    );
}

type SiteOption = {
    id: number;
    name: string;
};

export default function AssetsIndex({ assets, sites }: { assets: Asset[]; sites: SiteOption[] }) {
    const page = usePage();
    const { auth } = page.props;
    const pageUrl = page.url;
    const [addAssetOpen, setAddAssetOpen] = useState(false);
    const [scanOpen, setScanOpen] = useState(false);
    const [scanError, setScanError] = useState<string | null>(null);
    const scannerRef = useRef<Html5Qrcode | null>(null);
    const qrHandledRef = useRef(false);
    const [query, setQuery] = useState("");
    const [status, setStatus] = useState<(typeof statuses)[number]>("All");
    const [statusSort, setStatusSort] = useState<"asc" | "desc" | null>(null);
    const [columnOrder, setColumnOrder] = useState<ColumnKey[]>(
        normalizeColumnOrder(auth.user.asset_table_config?.columnOrder),
    );
    const [visibleColumns, setVisibleColumns] = useState<ColumnKey[]>(
        normalizeVisibleColumns(auth.user.asset_table_config?.visibleColumns),
    );
    const [configLoaded, setConfigLoaded] = useState(false);
    const [initialColumnOrder] = useState(columnOrder);
    const [initialVisibleColumns] = useState(visibleColumns);

    useEffect(() => {
        setConfigLoaded(true);
    }, []);

    useEffect(() => {
        const currentUrl = new URL(pageUrl, window.location.origin);

        if (currentUrl.searchParams.get("scan") !== "1") {
            return;
        }

        setScanOpen(true);
        currentUrl.searchParams.delete("scan");
        router.get(
            assetsIndex.url(),
            {},
            {
                preserveScroll: true,
                preserveState: true,
                replace: true,
            },
        );
    }, [pageUrl]);

    useEffect(() => {
        if (
            !configLoaded ||
            (JSON.stringify(columnOrder) === JSON.stringify(initialColumnOrder) &&
                JSON.stringify(visibleColumns) === JSON.stringify(initialVisibleColumns))
        ) {
            return;
        }

        const timeout = window.setTimeout(() => {
            router.patch(
                "/account/asset-table",
                { columnOrder, visibleColumns },
                { preserveScroll: true, preserveState: true },
            );
        }, 350);

        return () => window.clearTimeout(timeout);
    }, [columnOrder, configLoaded, initialColumnOrder, initialVisibleColumns, visibleColumns]);

    const filteredAssets = useMemo(() => {
        const normalizedQuery = query.toLowerCase().trim();

        const filtered = assets.filter((asset) => {
            const matchesStatus = status === "All" || asset.status === status;
            const matchesQuery =
                normalizedQuery.length === 0 ||
                [asset.id, asset.name, asset.category, asset.serial, asset.assignee, asset.location]
                    .filter(Boolean)
                    .some((value) => value?.toLowerCase().includes(normalizedQuery));

            return matchesStatus && matchesQuery;
        });

        if (!statusSort) {
            return filtered;
        }

        const statusOrder: Record<AssetStatusType, number> = {
            Assigned: 1,
            Available: 2,
            Maintenance: 3,
            Retired: 4,
        };

        return [...filtered].sort((first, second) => {
            const comparison = statusOrder[first.status] - statusOrder[second.status];

            if (comparison !== 0) {
                return statusSort === "asc" ? comparison : -comparison;
            }

            return first.id.localeCompare(second.id);
        });
    }, [assets, query, status, statusSort]);

    const orderedVisibleColumns = useMemo(
        () =>
            columnOrder.flatMap((key) => {
                if (!visibleColumns.includes(key)) {
                    return [];
                }

                const column = columns.find((item) => item.key === key);

                return column ? [column] : [];
            }),
        [columnOrder, visibleColumns],
    );

    const toggleColumn = (key: ColumnKey) => {
        setVisibleColumns((current) =>
            current.includes(key) ? current.filter((column) => column !== key) : [...current, key],
        );
    };

    const moveColumn = (sourceKey: ColumnKey, targetKey: ColumnKey) => {
        if (sourceKey === targetKey) {
            return;
        }

        setColumnOrder((current) => {
            const next = [...current];
            const fromIndex = next.indexOf(sourceKey);
            const targetIndex = next.indexOf(targetKey);

            next.splice(fromIndex, 1);
            next.splice(targetIndex, 0, sourceKey);

            return next;
        });
    };

    const resolveQrValue = useCallback((decodedText: string) => {
        const decodedValue = decodedText.trim();
        let assetId = decodedValue;

        try {
            const url = new URL(decodedValue, window.location.origin);
            const match = url.pathname.match(/^\/assets\/([^/]+)\/?$/);

            if (match?.[1]) {
                assetId = decodeURIComponent(match[1]);
            } else if (/^https?:\/\//i.test(decodedValue)) {
                assetId = "";
            }
        } catch {
            if (/^https?:\/\//i.test(decodedValue)) {
                assetId = "";
            }
        }

        if (assetId === "") {
            setScanError("This QR code is not a valid asset QR.");
            return;
        }

        if (qrHandledRef.current) {
            return;
        }

        qrHandledRef.current = true;
        const destination = assetShow.url(encodeURIComponent(assetId));
        const scanner = scannerRef.current;

        const openAsset = () => {
            setScanOpen(false);
            router.visit(destination);
        };

        if (!scanner) {
            openAsset();
            return;
        }

        void stopAndClearScanner(scanner).finally(() => {
            if (scannerRef.current === scanner) {
                scannerRef.current = null;
            }

            openAsset();
        });
    }, []);

    const columnValue = (asset: Asset, key: ColumnKey): React.ReactNode => {
        switch (key) {
            case "name":
                return (
                    <Link
                        href={`/assets/${asset.id}`}
                        className="font-medium text-indigo-600 hover:underline"
                    >
                        {asset.name}
                    </Link>
                );
            case "name_ar":
                return asset.name_ar;
            case "category":
                return asset.category;
            case "serial":
                return asset.serial;
            case "brand":
                return asset.brand || "Not recorded";
            case "purchase_cost":
                return asset.purchase_cost;
            case "purchase_date":
                return asset.purchase_date;
            case "location":
                return asset.location;
            case "warranty_until":
                return asset.warranty_until;
            case "condition":
                return asset.condition;
            case "assignee":
                return asset.assignee ?? "Unassigned";
            case "allocation_date":
                return asset.allocation_date;
            case "status":
                return <AssetStatus status={asset.status} />;
        }
    };

    useEffect(() => {
        if (!scanOpen) {
            return;
        }

        setScanError(null);
        qrHandledRef.current = false;

        if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
            setScanError(
                "Live camera scanning on mobile requires an HTTPS connection. Open the app using its HTTPS address and allow camera access.",
            );
            return;
        }

        let cancelled = false;
        let timeoutId: number | undefined;
        let scanner: Html5Qrcode | null = null;

        const startScanner = () => {
            if (cancelled) {
                return;
            }

            const readerElement = document.getElementById("asset-qr-reader");

            if (!readerElement) {
                timeoutId = window.setTimeout(startScanner, 50);
                return;
            }

            scanner = new Html5Qrcode("asset-qr-reader");
            scannerRef.current = scanner;

            void scanner
                .start(
                    { facingMode: "environment" },
                    { fps: 10, qrbox: { width: 240, height: 240 } },
                    (decodedText) => resolveQrValue(decodedText),
                    () => {
                        // Ignore frame-level decode misses while the camera is active.
                    },
                )
                .catch((error: unknown) => {
                    const message =
                        error instanceof Error
                            ? `Camera access failed: ${error.message}. Check your browser's camera permission and try again.`
                            : "Camera access failed. Allow camera access in your browser and try again.";
                    setScanError(message);
                });
        };

        timeoutId = window.setTimeout(startScanner, 50);

        return () => {
            cancelled = true;

            if (timeoutId) {
                window.clearTimeout(timeoutId);
            }

            const activeScanner = scannerRef.current;

            if (activeScanner) {
                void stopAndClearScanner(activeScanner).finally(() => {
                    if (scannerRef.current === activeScanner) {
                        scannerRef.current = null;
                    }
                });
            }
        };
    }, [resolveQrValue, scanOpen]);

    return (
        <>
            <Head title="Assets" />
            <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-sm font-medium text-indigo-600">Inventory</p>
                        <h1 className="mt-1 text-3xl font-bold tracking-tight">Assets</h1>
                        <p className="mt-2 text-muted-foreground">
                            Search, assign, inspect, and track every asset in one place.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button type="button" variant="outline" onClick={() => setScanOpen(true)}>
                            <QrCode />
                            Scan QR
                        </Button>
                        {auth.user.role === "admin" && (
                            <Button type="button" onClick={() => setAddAssetOpen(true)}>
                                <Plus />
                                Add asset
                            </Button>
                        )}
                    </div>
                </div>

                <Card className="gap-0 py-0">
                    <CardHeader className="flex-row items-center justify-between border-b py-4">
                        <div>
                            <CardTitle>Asset inventory</CardTitle>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {filteredAssets.length} of {assets.length} assets shown
                            </p>
                        </div>
                        <div className="hidden items-center gap-2 md:flex">
                            <Filter className="size-4 text-muted-foreground" />
                            {statuses.map((item) => (
                                <button
                                    key={item}
                                    type="button"
                                    onClick={() => setStatus(item)}
                                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                                        status === item
                                            ? "bg-indigo-600 text-white"
                                            : "bg-muted text-muted-foreground hover:text-foreground"
                                    }`}
                                >
                                    {item}
                                </button>
                            ))}
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="flex flex-col gap-3 border-b p-3 sm:p-4 lg:flex-row">
                            <div className="relative flex-1">
                                <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    value={query}
                                    onChange={(event) => setQuery(event.target.value)}
                                    placeholder="Search asset, tag, serial, employee, or site..."
                                    className="h-11 pl-9 sm:h-9"
                                />
                            </div>
                            <div className="flex flex-col gap-3 sm:flex-row">
                                <select
                                    value={status}
                                    onChange={(event) =>
                                        setStatus(event.target.value as (typeof statuses)[number])
                                    }
                                    className="h-11 rounded-md border bg-background px-3 text-sm sm:h-9"
                                >
                                    {statuses.map((item) => (
                                        <option key={item}>{item}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <Collapsible>
                            <div className="flex items-center justify-between border-b px-4 py-3">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Columns3 className="size-4" />
                                    {visibleColumns.length} columns visible · saved automatically
                                </div>
                                <CollapsibleTrigger asChild>
                                    <Button variant="ghost" size="sm">
                                        Customize columns
                                        <ChevronDown className="size-4" />
                                    </Button>
                                </CollapsibleTrigger>
                            </div>
                            <CollapsibleContent>
                                <div className="grid gap-3 border-b bg-muted/20 p-4 sm:grid-cols-2 lg:grid-cols-4">
                                    {columnOrder.map((key) => {
                                        const column = columns.find((item) => item.key === key);

                                        if (!column) {
                                            return null;
                                        }

                                        return (
                                            <label
                                                key={column.key}
                                                className="flex items-center gap-2 text-sm"
                                            >
                                                <Checkbox
                                                    checked={visibleColumns.includes(column.key)}
                                                    onCheckedChange={() => toggleColumn(column.key)}
                                                />
                                                {column.label}
                                            </label>
                                        );
                                    })}
                                </div>
                            </CollapsibleContent>
                        </Collapsible>

                        <div className="space-y-3 p-3 md:hidden">
                            {filteredAssets.map((asset) => (
                                <Link
                                    key={asset.id}
                                    href={`/assets/${asset.id}`}
                                    className="block rounded-xl border bg-card p-4 shadow-sm transition-colors hover:border-primary/40 hover:bg-accent/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="truncate font-semibold">{asset.name}</p>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                {asset.id} · {asset.category}
                                            </p>
                                        </div>
                                        <AssetStatus status={asset.status} />
                                    </div>
                                    <div className="mt-4 grid grid-cols-2 gap-3 border-t pt-3 text-sm">
                                        <div className="min-w-0">
                                            <p className="text-xs text-muted-foreground">
                                                Location
                                            </p>
                                            <p className="truncate font-medium">{asset.location}</p>
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-xs text-muted-foreground">
                                                Assigned to
                                            </p>
                                            <p className="truncate font-medium">
                                                {asset.assignee ?? "Unassigned"}
                                            </p>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>

                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full min-w-[780px] text-left text-sm">
                                <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
                                    <tr>
                                        {orderedVisibleColumns.map((column) => (
                                            <th
                                                key={column.key}
                                                draggable
                                                onDragStart={(event) => {
                                                    event.dataTransfer.effectAllowed = "move";
                                                    event.dataTransfer.setData(
                                                        "text/plain",
                                                        column.key,
                                                    );
                                                }}
                                                onDragOver={(event) => {
                                                    event.preventDefault();
                                                    event.dataTransfer.dropEffect = "move";
                                                }}
                                                onDrop={(event) => {
                                                    event.preventDefault();
                                                    const sourceKey =
                                                        event.dataTransfer.getData("text/plain");

                                                    if (
                                                        columnKeys.includes(sourceKey as ColumnKey)
                                                    ) {
                                                        moveColumn(
                                                            sourceKey as ColumnKey,
                                                            column.key,
                                                        );
                                                    }
                                                }}
                                                className="cursor-move px-5 py-3 font-medium"
                                                title="Drag to move this column"
                                            >
                                                {column.key === "status" ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setStatusSort((current) =>
                                                                current === null
                                                                    ? "asc"
                                                                    : current === "asc"
                                                                      ? "desc"
                                                                      : null,
                                                            );
                                                        }}
                                                        className="flex cursor-pointer items-center gap-2 font-medium"
                                                        title={
                                                            statusSort === null
                                                                ? "Sort status ascending"
                                                                : statusSort === "asc"
                                                                  ? "Sort status descending"
                                                                  : "Clear status sorting"
                                                        }
                                                        aria-label={`Status: ${
                                                            statusSort === null
                                                                ? "not sorted"
                                                                : statusSort === "asc"
                                                                  ? "sorted ascending"
                                                                  : "sorted descending"
                                                        }`}
                                                    >
                                                        <GripVertical className="size-3.5 text-muted-foreground" />
                                                        {column.label}
                                                        {statusSort === "asc" ? (
                                                            <ArrowUpAZ className="size-4" />
                                                        ) : statusSort === "desc" ? (
                                                            <ArrowDownAZ className="size-4" />
                                                        ) : null}
                                                    </button>
                                                ) : (
                                                    <span className="flex items-center gap-2">
                                                        <GripVertical className="size-3.5 text-muted-foreground" />
                                                        {column.label}
                                                    </span>
                                                )}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {filteredAssets.map((asset) => (
                                        <tr key={asset.id} className="hover:bg-muted/30">
                                            {orderedVisibleColumns.map((column) => (
                                                <td
                                                    key={column.key}
                                                    className="max-w-[260px] px-5 py-4"
                                                >
                                                    {columnValue(asset, column.key)}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {filteredAssets.length === 0 && (
                            <div className="p-10 text-center text-muted-foreground">
                                No assets match your filters.
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <Dialog open={addAssetOpen} onOpenChange={setAddAssetOpen}>
                <DialogContent className="sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Add asset</DialogTitle>
                        <DialogDescription>
                            Create a new asset record in the company inventory.
                        </DialogDescription>
                    </DialogHeader>
                    <Form
                        action="/assets"
                        method="post"
                        resetOnSuccess
                        onSuccess={() => setAddAssetOpen(false)}
                        className="grid gap-4 sm:grid-cols-2"
                    >
                        {({ processing, errors }) => (
                            <>
                                <div className="grid gap-2">
                                    <Label htmlFor="asset_id">Asset ID</Label>
                                    <Input
                                        id="asset_id"
                                        name="asset_id"
                                        required
                                        placeholder="A-900"
                                    />
                                    <InputError message={errors.asset_id} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="brand">Brand</Label>
                                    <Input id="brand" name="brand" required placeholder="Dell" />
                                    <InputError message={errors.brand} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="asset_type">Asset type</Label>
                                    <Input
                                        id="asset_type"
                                        name="asset_type"
                                        required
                                        placeholder="Laptop"
                                    />
                                    <InputError message={errors.asset_type} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="location">Location</Label>
                                    <select
                                        id="location"
                                        name="location"
                                        required
                                        defaultValue=""
                                        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                                    >
                                        <option value="" disabled>
                                            Select site
                                        </option>
                                        {sites.map((site) => (
                                            <option key={site.id} value={site.id}>
                                                {site.name}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.location} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="status">Status</Label>
                                    <select
                                        id="status"
                                        name="status"
                                        defaultValue="Available"
                                        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                                    >
                                        <option value="Assigned">Assigned</option>
                                        <option value="Available">Available</option>
                                        <option value="Maintenance">Maintenance</option>
                                        <option value="Retired">Retired</option>
                                    </select>
                                    <InputError message={errors.status} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="serial_number">Serial number</Label>
                                    <Input
                                        id="serial_number"
                                        name="serial_number"
                                        placeholder="Serial number"
                                    />
                                    <InputError message={errors.serial_number} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="employee_id">Employee ID</Label>
                                    <Input
                                        id="employee_id"
                                        name="employee_id"
                                        placeholder="Employee ID"
                                    />
                                    <InputError message={errors.employee_id} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="employee_name">Full name</Label>
                                    <Input
                                        id="employee_name"
                                        name="employee_name"
                                        placeholder="Employee full name"
                                    />
                                    <InputError message={errors.employee_name} />
                                </div>
                                <div className="grid gap-2 sm:col-span-2">
                                    <Label htmlFor="allocation_date">Allocation date</Label>
                                    <Input
                                        id="allocation_date"
                                        name="allocation_date"
                                        type="date"
                                    />
                                    <InputError message={errors.allocation_date} />
                                </div>
                                <DialogFooter className="sm:col-span-2">
                                    <DialogClose asChild>
                                        <Button type="button" variant="outline">
                                            Cancel
                                        </Button>
                                    </DialogClose>
                                    <Button type="submit" disabled={processing}>
                                        {processing && <Spinner />}
                                        Add asset
                                    </Button>
                                </DialogFooter>
                            </>
                        )}
                    </Form>
                </DialogContent>
            </Dialog>

            <Dialog
                open={scanOpen}
                onOpenChange={(open) => {
                    setScanOpen(open);
                    if (!open && scannerRef.current) {
                        const scanner = scannerRef.current;
                        void stopAndClearScanner(scanner).finally(() => {
                            if (scannerRef.current === scanner) {
                                scannerRef.current = null;
                            }
                        });
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Scan asset QR code</DialogTitle>
                        <DialogDescription>
                            Center the QR code in the camera view to open the asset.
                        </DialogDescription>
                    </DialogHeader>
                    <div
                        id="asset-qr-reader"
                        className="min-h-64 w-full overflow-hidden rounded-lg border bg-black"
                    />
                    {scanError && (
                        <p className="text-sm text-destructive" role="alert">
                            {scanError}
                        </p>
                    )}
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button type="button" variant="outline">
                                Close
                            </Button>
                        </DialogClose>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

AssetsIndex.layout = {
    breadcrumbs: [
        { title: "Overview", href: "/overview" },
        { title: "Assets", href: "/assets" },
    ],
};
