import { Head, Link } from "@inertiajs/react";
import {
    ArrowLeft,
    ArrowUpRight,
    ClipboardCheck,
    Hash,
    MapPin,
    Package,
    Search,
    UserRound,
    Wrench,
} from "lucide-react";
import { AssetStatus } from "@/components/asset-status";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Asset } from "@/types/asset";

type AttentionIssue = "maintenance" | "missing-serial" | "unassigned";

const issueDetails: Record<
    AttentionIssue,
    {
        title: string;
        description: string;
        finding: string;
        nextStep: string;
        icon: typeof Wrench;
    }
> = {
    maintenance: {
        title: "Maintenance records",
        description: "Assets marked for maintenance that may need inspection or repair.",
        finding: "Maintenance status",
        nextStep: "Review the condition notes and schedule any required follow-up.",
        icon: Wrench,
    },
    "missing-serial": {
        title: "Missing serial numbers",
        description: "Asset records without a recorded serial number.",
        finding: "Serial number not recorded",
        nextStep: "Check the asset label and complete the serial number in its record.",
        icon: Hash,
    },
    unassigned: {
        title: "Unassigned assets",
        description: "Assets that do not currently have an assignee recorded.",
        finding: "No current assignee",
        nextStep: "Confirm the asset's availability or record its current assignee.",
        icon: UserRound,
    },
};

export default function AttentionRequired({
    issue,
    assets,
}: {
    issue: AttentionIssue;
    assets: Asset[];
}) {
    const details = issueDetails[issue];
    const IssueIcon = details.icon;
    const locationCount = new Set(assets.map((asset) => asset.location)).size;
    const statusCount = new Set(assets.map((asset) => asset.status)).size;

    return (
        <>
            <Head title={details.title} />
            <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
                <Link
                    href="/overview"
                    className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft className="size-4" />
                    Back to overview
                </Link>

                <div className="flex flex-col gap-4 rounded-2xl border bg-gradient-to-br from-amber-50/80 via-background to-background p-5 shadow-sm dark:from-amber-950/20 sm:flex-row sm:items-center sm:justify-between sm:p-7">
                    <div className="flex items-start gap-4">
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                            <IssueIcon className="size-6" />
                        </span>
                        <div>
                            <p className="text-sm font-medium text-amber-700 dark:text-amber-300">
                                Attention required
                            </p>
                            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                                {details.title}
                            </h1>
                            <p className="mt-2 text-muted-foreground">{details.description}</p>
                        </div>
                    </div>
                    <Button variant="outline" asChild>
                        <Link href="/assets">
                            <Search />
                            Browse all assets
                        </Link>
                    </Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                    {[
                        { label: "Records to review", value: assets.length, icon: Package },
                        { label: "Locations affected", value: locationCount, icon: MapPin },
                        { label: "Statuses represented", value: statusCount, icon: ClipboardCheck },
                    ].map(({ label, value, icon: Icon }) => (
                        <Card key={label} className="gap-3 py-5">
                            <CardHeader className="flex-row items-center justify-between">
                                <CardTitle className="text-sm font-medium text-muted-foreground">
                                    {label}
                                </CardTitle>
                                <Icon className="size-5 text-amber-600" />
                            </CardHeader>
                            <CardContent>
                                <p className="text-3xl font-bold tracking-tight">{value}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Assets to review</CardTitle>
                        <p className="text-sm text-muted-foreground">
                            Select an asset to see its complete record.
                        </p>
                    </CardHeader>
                    <CardContent>
                        {assets.length === 0 ? (
                            <div className="flex flex-col items-center gap-2 py-10 text-center">
                                <span className="flex size-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                                    <Package className="size-5" />
                                </span>
                                <p className="font-medium">Nothing needs review here</p>
                                <p className="text-sm text-muted-foreground">
                                    No matching asset records were found.
                                </p>
                            </div>
                        ) : (
                            <div className="divide-y">
                                {assets.map((asset) => (
                                    <Link
                                        key={asset.id}
                                        href={`/assets/${encodeURIComponent(asset.id)}`}
                                        className="flex flex-col gap-4 py-5 first:pt-0 last:pb-0 hover:opacity-80 sm:flex-row sm:items-start"
                                    >
                                        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                                            <Package className="size-5" />
                                        </span>
                                        <div className="min-w-0 flex-1 space-y-3">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <p className="font-semibold">{asset.name}</p>
                                                <AssetStatus status={asset.status} />
                                            </div>
                                            <p className="text-sm text-muted-foreground">
                                                {asset.id} · {asset.category} · {asset.model}
                                            </p>
                                            <p className="text-sm">
                                                <span className="font-medium">
                                                    {details.finding}:
                                                </span>{" "}
                                                {issue === "maintenance"
                                                    ? asset.condition
                                                    : issue === "missing-serial"
                                                      ? asset.serial
                                                      : (asset.assignee ?? "Not recorded")}
                                            </p>
                                            <dl className="grid gap-3 rounded-lg bg-muted/40 p-3 text-sm sm:grid-cols-3">
                                                <div>
                                                    <dt className="text-xs text-muted-foreground">
                                                        Location
                                                    </dt>
                                                    <dd className="mt-1 font-medium">
                                                        {asset.location}
                                                    </dd>
                                                </div>
                                                <div>
                                                    <dt className="text-xs text-muted-foreground">
                                                        Serial number
                                                    </dt>
                                                    <dd className="mt-1 font-medium">
                                                        {asset.serial}
                                                    </dd>
                                                </div>
                                                <div>
                                                    <dt className="text-xs text-muted-foreground">
                                                        Assignee
                                                    </dt>
                                                    <dd className="mt-1 font-medium">
                                                        {asset.assignee ?? "Unassigned"}
                                                    </dd>
                                                </div>
                                            </dl>
                                            <p className="text-xs text-muted-foreground">
                                                Suggested next step: {details.nextStep}
                                            </p>
                                        </div>
                                        <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" />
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

AttentionRequired.layout = {
    breadcrumbs: [
        { title: "Overview", href: "/overview" },
        { title: "Attention required", href: "#" },
    ],
};
