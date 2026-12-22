import { Head, Link } from "@inertiajs/react";
import {
    ArrowLeft,
    CalendarDays,
    CheckCircle2,
    ClipboardCheck,
    History,
    MapPin,
    Package,
    QrCode,
    ShieldCheck,
    UserRound,
    Wrench,
} from "lucide-react";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { AssetStatus } from "@/components/asset-status";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import type { Asset } from "@/types/asset";

export default function AssetShow({ asset }: { asset: Asset }) {
    const [status, setStatus] = useState(asset.status);
    const [assignee, setAssignee] = useState(asset.assignee);
    const [qrOpen, setQrOpen] = useState(false);
    const [qrDataUrl, setQrDataUrl] = useState("");
    const assetUrl =
        typeof window === "undefined"
            ? `/assets/${encodeURIComponent(asset.id)}`
            : `${window.location.origin}/assets/${encodeURIComponent(asset.id)}`;

    useEffect(() => {
        if (!qrOpen) {
            return;
        }

        void QRCode.toDataURL(assetUrl, {
            width: 320,
            margin: 2,
            errorCorrectionLevel: "M",
        })
            .then(setQrDataUrl)
            .catch(() => setQrDataUrl(""));
    }, [assetUrl, qrOpen]);

    const toggleAssignment = () => {
        if (status === "Assigned") {
            setStatus("Available");
            setAssignee(null);
        } else {
            setStatus("Assigned");
            setAssignee("Alex Morgan");
        }
    };

    return (
        <>
            <Head title={asset.name} />
            <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
                <Link
                    href="/assets"
                    className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft className="size-4" />
                    Back to assets
                </Link>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-4">
                        <div className="flex size-14 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950">
                            <Package className="size-7" />
                        </div>
                        <div>
                            <div className="flex flex-wrap items-center gap-3">
                                <h1 className="text-3xl font-bold tracking-tight">{asset.name}</h1>
                                <AssetStatus status={status} />
                            </div>
                            <p className="mt-1 text-muted-foreground">
                                {asset.id} · {asset.category} · {asset.model}
                            </p>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:flex">
                        <Button type="button" variant="outline" onClick={() => setQrOpen(true)}>
                            <QrCode />
                            Show QR
                        </Button>
                        <Button onClick={toggleAssignment}>
                            {status === "Assigned" ? "Check in" : "Check out"}
                        </Button>
                    </div>
                </div>

                <div className="grid gap-6 xl:grid-cols-[1.45fr_1fr]">
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Asset details</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <dl className="grid gap-5 sm:grid-cols-2">
                                    {[
                                        ["Serial number", asset.serial],
                                        ["Condition", asset.condition],
                                        ["Purchase date", asset.purchase_date],
                                        ["Purchase cost", asset.purchase_cost],
                                        ["Warranty until", asset.warranty_until],
                                        ["Allocation date", asset.allocation_date],
                                    ].map(([label, value]) => (
                                        <div key={label}>
                                            <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                                                {label}
                                            </dt>
                                            <dd className="mt-1 font-medium">{value}</dd>
                                        </div>
                                    ))}
                                </dl>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Lifecycle history</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-5">
                                    {asset.history.map((event, index) => (
                                        <div
                                            key={`${event.type}-${event.date}`}
                                            className="flex gap-4"
                                        >
                                            <div className="flex flex-col items-center">
                                                <span className="flex size-8 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 dark:bg-indigo-950">
                                                    {event.type === "Maintenance" ? (
                                                        <Wrench className="size-4" />
                                                    ) : event.type === "Inspection" ? (
                                                        <ClipboardCheck className="size-4" />
                                                    ) : (
                                                        <History className="size-4" />
                                                    )}
                                                </span>
                                                {index < asset.history.length - 1 && (
                                                    <span className="mt-1 h-full w-px bg-border" />
                                                )}
                                            </div>
                                            <div className="pb-1">
                                                <p className="font-medium">{event.type}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    {event.detail}
                                                </p>
                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    {event.date}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Current custody</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <span className="flex size-10 items-center justify-center rounded-full bg-muted">
                                        <UserRound className="size-5" />
                                    </span>
                                    <div>
                                        <p className="font-medium">{assignee ?? "Unassigned"}</p>
                                        <p className="text-sm text-muted-foreground">
                                            {assignee
                                                ? "Current assignee"
                                                : "Available for deployment"}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 text-sm">
                                    <MapPin className="size-4 text-muted-foreground" />
                                    {asset.location}
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Health & compliance</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {[
                                    [CheckCircle2, "Inspection complete", "21 Nov 2026"],
                                    [ShieldCheck, "Warranty active", asset.warranty_until],
                                    [CalendarDays, "Allocation date", asset.allocation_date],
                                ].map(([Icon, label, value]) => (
                                    <div key={label as string} className="flex items-center gap-3">
                                        <Icon className="size-5 text-emerald-600" />
                                        <div>
                                            <p className="text-sm font-medium">{label as string}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {value as string}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>

            <Dialog open={qrOpen} onOpenChange={setQrOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Asset QR code</DialogTitle>
                        <DialogDescription>
                            Scan this code to open this asset record.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex flex-col items-center gap-3">
                        {qrDataUrl ? (
                            <img
                                src={qrDataUrl}
                                alt="Asset QR code"
                                className="size-64 rounded-lg border bg-white p-3"
                            />
                        ) : (
                            <div className="flex size-64 items-center justify-center rounded-lg border text-sm text-muted-foreground">
                                Generating QR code...
                            </div>
                        )}
                    </div>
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

AssetShow.layout = {
    breadcrumbs: [
        { title: "Overview", href: "/" },
        { title: "Assets", href: "/assets" },
        { title: "Asset details", href: "#" },
    ],
};
