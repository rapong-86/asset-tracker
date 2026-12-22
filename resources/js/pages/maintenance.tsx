import { Head, Link } from "@inertiajs/react";
import { ClipboardCheck, Package, UserCheck, Wrench } from "lucide-react";
import { AssetStatus } from "@/components/asset-status";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Asset } from "@/types/asset";

export default function Maintenance({ assets }: { assets: Asset[] }) {
    const maintenanceAssets = assets.filter((asset) => asset.status === "Maintenance");
    const assignedCount = assets.filter((asset) => asset.status === "Assigned").length;
    const availableCount = assets.filter((asset) => asset.status === "Available").length;
    const metrics = [
        {
            icon: Wrench,
            label: "Maintenance records",
            value: maintenanceAssets.length,
        },
        {
            icon: UserCheck,
            label: "Assigned assets",
            value: assignedCount,
        },
        {
            icon: ClipboardCheck,
            label: "Available assets",
            value: availableCount,
        },
    ];

    return (
        <>
            <Head title="Maintenance" />
            <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
                <div>
                    <p className="text-sm font-medium text-indigo-600">Asset care</p>
                    <h1 className="mt-1 text-3xl font-bold tracking-tight">Maintenance</h1>
                    <p className="mt-2 text-muted-foreground">
                        Review real asset records that contain maintenance or damage notes.
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                    {metrics.map(({ icon: Icon, label, value }) => (
                        <Card key={label} className="gap-3 py-5">
                            <CardHeader className="flex-row items-center justify-between">
                                <CardTitle className="text-sm text-muted-foreground">
                                    {label}
                                </CardTitle>
                                <Icon className="size-5 text-indigo-600" />
                            </CardHeader>
                            <CardContent>
                                <p className="text-3xl font-bold">{value}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Assets requiring maintenance review</CardTitle>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Derived from descriptions in the Excel workbook
                        </p>
                    </CardHeader>
                    <CardContent>
                        {maintenanceAssets.length === 0 ? (
                            <p className="py-8 text-center text-muted-foreground">
                                No maintenance records were found.
                            </p>
                        ) : (
                            <div className="divide-y">
                                {maintenanceAssets.map((asset) => (
                                    <Link
                                        key={asset.id}
                                        href={`/assets/${asset.id}`}
                                        className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center"
                                    >
                                        <span className="flex size-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950">
                                            <Package className="size-5" />
                                        </span>
                                        <div className="flex-1">
                                            <p className="font-medium">{asset.name}</p>
                                            <p className="text-sm text-muted-foreground">
                                                {asset.id} · {asset.location}
                                            </p>
                                            <p className="mt-1 text-sm">{asset.condition}</p>
                                        </div>
                                        <AssetStatus status={asset.status} />
                                    </Link>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

Maintenance.layout = {
    breadcrumbs: [
        { title: "Overview", href: "/" },
        { title: "Maintenance", href: "/maintenance" },
    ],
};
