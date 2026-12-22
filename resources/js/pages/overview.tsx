import { Head, Link, usePage } from "@inertiajs/react";
import {
    ArrowUpRight,
    BarChart3,
    ClipboardCheck,
    MapPin,
    Package,
    Search,
    TrendingUp,
    UserCheck,
    Wrench,
} from "lucide-react";
import { AssetStatus } from "@/components/asset-status";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { capitalizeName } from "@/lib/utils";
import { show as attentionRequiredShow } from "@/routes/attention-required";
import type { Asset } from "@/types/asset";

export default function Overview({ assets }: { assets: Asset[] }) {
    const { auth } = usePage().props;
    const displayName = auth.user ? capitalizeName(auth.user.name) : "there";
    const assigned = assets.filter((asset) => asset.status === "Assigned").length;
    const available = assets.filter((asset) => asset.status === "Available").length;
    const maintenance = assets.filter((asset) => asset.status === "Maintenance").length;
    const missingSerial = assets.filter((asset) => asset.serial === "Not recorded").length;
    const unassigned = assets.filter((asset) => asset.assignee === null).length;
    const percentage = (count: number) =>
        assets.length === 0 ? 0 : Math.round((count / assets.length) * 100);
    const attentionItems = [
        {
            issue: "maintenance",
            count: maintenance,
            label: "Maintenance records",
            action: "Review asset notes",
        },
        {
            issue: "missing-serial",
            count: missingSerial,
            label: "Missing serial numbers",
            action: "Complete asset records",
        },
        {
            issue: "unassigned",
            count: unassigned,
            label: "Unassigned assets",
            action: "Review availability",
        },
    ] as const;

    const statusDistribution = [
        { label: "Assigned", count: assigned, color: "bg-blue-500" },
        { label: "Available", count: available, color: "bg-emerald-500" },
        { label: "Maintenance", count: maintenance, color: "bg-amber-500" },
    ];

    const typeDistribution = Object.entries(
        assets.reduce<Record<string, number>>((counts, asset) => {
            counts[asset.category] = (counts[asset.category] ?? 0) + 1;
            return counts;
        }, {}),
    )
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5);

    const locationDistribution = Object.entries(
        assets.reduce<Record<string, number>>((counts, asset) => {
            counts[asset.location] = (counts[asset.location] ?? 0) + 1;
            return counts;
        }, {}),
    )
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5);

    const metrics = [
        {
            label: "Total assets",
            value: assets.length,
            detail: "Current database records",
            icon: Package,
            tone: "text-indigo-600",
        },
        {
            label: "Assigned",
            value: assigned,
            detail: `${percentage(assigned)}% of inventory`,
            icon: UserCheck,
            tone: "text-blue-600",
        },
        {
            label: "Available",
            value: available,
            detail: `${percentage(available)}% ready to deploy`,
            icon: ClipboardCheck,
            tone: "text-emerald-600",
        },
        {
            label: "Maintenance",
            value: maintenance,
            detail: "Records requiring review",
            icon: Wrench,
            tone: "text-amber-600",
        },
    ];

    return (
        <>
            <Head title="Overview" />
            <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
                <div className="flex flex-col gap-4 rounded-2xl border bg-gradient-to-br from-indigo-50/80 via-background to-background p-5 shadow-sm dark:from-indigo-950/30 sm:flex-row sm:items-end sm:justify-between sm:p-7">
                    <div>
                        <p className="text-sm font-medium text-indigo-600">Asset operations</p>
                        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                            Good afternoon, {displayName}
                        </h1>
                        <p className="mt-2 text-muted-foreground">
                            A live summary of the company asset inventory.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button variant="outline" asChild>
                            <Link href="/assets">
                                <Search />
                                Find asset
                            </Link>
                        </Button>
                        <Button asChild>
                            <Link href="/reports">
                                <BarChart3 />
                                Open reports
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {metrics.map((metric) => (
                        <Card key={metric.label} className="gap-4 py-5">
                            <CardHeader className="flex-row items-center justify-between">
                                <CardTitle className="text-sm font-medium text-muted-foreground">
                                    {metric.label}
                                </CardTitle>
                                <metric.icon className={`size-5 ${metric.tone}`} />
                            </CardHeader>
                            <CardContent>
                                <p className="text-3xl font-bold tracking-tight">{metric.value}</p>
                                <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                                    <TrendingUp className="size-3 text-emerald-600" />
                                    {metric.detail}
                                </p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="grid gap-6 xl:grid-cols-[1.45fr_1fr]">
                    <Card>
                        <CardHeader>
                            <CardTitle>Asset status distribution</CardTitle>
                            <p className="text-sm text-muted-foreground">
                                Current status across the full inventory
                            </p>
                        </CardHeader>
                        <CardContent>
                            <div className="flex h-60 items-end gap-5 border-b border-l px-4 pb-3">
                                {statusDistribution.map((status) => (
                                    <div
                                        key={status.label}
                                        className="flex h-full flex-1 flex-col justify-end"
                                    >
                                        <p className="mb-2 text-center text-sm font-semibold">
                                            {status.count}
                                        </p>
                                        <div
                                            className={`mx-auto w-full max-w-20 rounded-t-md ${status.color}`}
                                            style={{
                                                height: `${percentage(status.count)}%`,
                                            }}
                                        />
                                        <p className="mt-2 text-center text-xs text-muted-foreground">
                                            {status.label}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Attention required</CardTitle>
                            <p className="text-sm text-muted-foreground">
                                Records that need review
                            </p>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {attentionItems.map(({ issue, count, label, action }) => (
                                <Link
                                    key={label}
                                    href={attentionRequiredShow.url({ issue })}
                                    className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted/40"
                                >
                                    <span className="flex size-9 items-center justify-center rounded-full bg-amber-100 text-sm font-semibold text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                                        {count}
                                    </span>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium">{label}</p>
                                        <p className="text-xs text-muted-foreground">{action}</p>
                                    </div>
                                    <ArrowUpRight className="size-4 text-muted-foreground" />
                                </Link>
                            ))}
                        </CardContent>
                    </Card>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Top asset types</CardTitle>
                            <p className="text-sm text-muted-foreground">
                                Highest-volume categories
                            </p>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {typeDistribution.map(([type, count]) => (
                                <div key={type}>
                                    <div className="mb-1 flex justify-between text-sm">
                                        <span className="font-medium">{type}</span>
                                        <span className="text-muted-foreground">{count}</span>
                                    </div>
                                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                                        <div
                                            className="h-full rounded-full bg-indigo-500"
                                            style={{ width: `${percentage(count)}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Assets by location</CardTitle>
                            <p className="text-sm text-muted-foreground">
                                Largest inventory locations
                            </p>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {locationDistribution.map(([location, count]) => (
                                <div
                                    key={location}
                                    className="flex items-center gap-3 rounded-lg border p-3"
                                >
                                    <span className="flex size-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950">
                                        <MapPin className="size-4" />
                                    </span>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium">{location}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {percentage(count)}% of inventory
                                        </p>
                                    </div>
                                    <span className="font-semibold">{count}</span>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader className="flex-row items-center justify-between">
                        <div>
                            <CardTitle>Asset records</CardTitle>
                            <p className="mt-1 text-sm text-muted-foreground">
                                A quick view of current inventory records
                            </p>
                        </div>
                        <Button variant="ghost" size="sm" asChild>
                            <Link href="/assets">
                                View all <ArrowUpRight />
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        <div className="divide-y">
                            {assets.slice(0, 5).map((asset) => (
                                <Link
                                    key={asset.id}
                                    href={`/assets/${asset.id}`}
                                    className="flex items-center gap-4 py-4 first:pt-0 last:pb-0 hover:opacity-75"
                                >
                                    <div className="flex size-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950">
                                        <Package className="size-5" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-medium">{asset.name}</p>
                                        <p className="text-sm text-muted-foreground">
                                            {asset.id} · {asset.category} · {asset.location}
                                        </p>
                                    </div>
                                    <AssetStatus status={asset.status} />
                                </Link>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

Overview.layout = {
    breadcrumbs: [{ title: "Overview", href: "/overview" }],
};
