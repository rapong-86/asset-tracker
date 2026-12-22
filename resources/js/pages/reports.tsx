import { Head } from "@inertiajs/react";
import { BarChart3, FileText, PieChart, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Asset } from "@/types/asset";

export default function Reports({ assets }: { assets: Asset[] }) {
    const total = assets.length;
    const assigned = assets.filter((asset) => asset.status === "Assigned").length;
    const available = assets.filter((asset) => asset.status === "Available").length;
    const maintenance = assets.filter((asset) => asset.status === "Maintenance").length;
    const missingSerial = assets.filter((asset) => asset.serial === "Not recorded").length;
    const withWarranty = assets.filter((asset) => asset.warranty_until !== "Not recorded").length;
    const percentage = (count: number) => (total === 0 ? 0 : Math.round((count / total) * 100));

    const distribution = [
        ["Assigned", assigned, "bg-indigo-500"],
        ["Available", available, "bg-emerald-500"],
        ["Maintenance", maintenance, "bg-amber-500"],
    ];

    const reportRows = [
        ["Asset inventory", `${total} current records`, "All imported assets"],
        ["Assigned assets", `${assigned} records`, "Current employee assignments"],
        ["Maintenance records", `${maintenance} records`, "Damage or maintenance notes"],
        ["Missing serial numbers", `${missingSerial} records`, "Records to complete"],
    ];

    return (
        <>
            <Head title="Reports" />
            <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
                <div>
                    <p className="text-sm font-medium text-indigo-600">Insights</p>
                    <h1 className="mt-1 text-3xl font-bold tracking-tight">Reports</h1>
                    <p className="mt-2 text-muted-foreground">
                        Insights calculated directly from the imported Excel records.
                    </p>
                </div>

                <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
                    <Card>
                        <CardHeader>
                            <CardTitle>Asset distribution</CardTitle>
                            <p className="text-sm text-muted-foreground">
                                Status across the current asset database
                            </p>
                        </CardHeader>
                        <CardContent>
                            <div className="flex h-56 items-end gap-4 border-b border-l px-4 pb-2">
                                {distribution.map(([label, count, color]) => {
                                    const value = percentage(count as number);

                                    return (
                                        <div
                                            key={label as string}
                                            className="flex h-full flex-1 flex-col justify-end"
                                        >
                                            <div
                                                className={`mx-auto w-full max-w-16 rounded-t-md ${color}`}
                                                style={{ height: `${value}%` }}
                                            />
                                            <p className="mt-2 text-center text-xs text-muted-foreground">
                                                {label as string} · {value}%
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Portfolio health</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-5">
                            {[
                                [TrendingUp, "Utilization", `${percentage(assigned)}%`, "Assigned"],
                                [
                                    PieChart,
                                    "Warranty coverage",
                                    `${percentage(withWarranty)}%`,
                                    "Warranty date recorded",
                                ],
                                [
                                    BarChart3,
                                    "Serial completeness",
                                    `${percentage(total - missingSerial)}%`,
                                    "Serial number recorded",
                                ],
                            ].map(([Icon, label, value, state]) => (
                                <div key={label as string} className="flex items-center gap-4">
                                    <span className="flex size-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950">
                                        <Icon className="size-5" />
                                    </span>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium">{label as string}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {state as string}
                                        </p>
                                    </div>
                                    <span className="text-xl font-bold">{value as string}</span>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Available reports</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="divide-y">
                            {reportRows.map(([name, count, description]) => (
                                <div
                                    key={name}
                                    className="flex items-center gap-4 py-4 first:pt-0 last:pb-0"
                                >
                                    <span className="flex size-10 items-center justify-center rounded-lg bg-muted">
                                        <FileText className="size-5" />
                                    </span>
                                    <div className="flex-1">
                                        <p className="font-medium">{name}</p>
                                        <p className="text-sm text-muted-foreground">
                                            {description}
                                        </p>
                                    </div>
                                    <span className="text-sm font-medium">{count}</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

Reports.layout = {
    breadcrumbs: [
        { title: "Overview", href: "/overview" },
        { title: "Reports", href: "/reports" },
    ],
};
