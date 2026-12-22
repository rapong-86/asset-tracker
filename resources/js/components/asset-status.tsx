import { Badge } from "@/components/ui/badge";
import type { AssetStatus } from "@/types/asset";

const statusStyles: Record<AssetStatus, string> = {
    Assigned:
        "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300",
    Available:
        "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300",
    Maintenance:
        "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300",
    Retired:
        "border-zinc-200 bg-zinc-100 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400",
};

export function AssetStatus({ status }: { status: AssetStatus }) {
    return (
        <Badge variant="outline" className={statusStyles[status]}>
            <span className="size-1.5 rounded-full bg-current" />
            {status}
        </Badge>
    );
}
