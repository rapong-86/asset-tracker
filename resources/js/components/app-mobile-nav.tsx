import { Link } from "@inertiajs/react";
import { BarChart3, LayoutDashboard, Package, QrCode } from "lucide-react";
import { useCurrentUrl } from "@/hooks/use-current-url";
import { cn } from "@/lib/utils";
import { index as assetsIndex } from "@/routes/assets";

const items = [
    { title: "Overview", href: "/overview", icon: LayoutDashboard },
    { title: "Assets", href: "/assets", icon: Package },
    { title: "Scan QR", href: assetsIndex.url({ query: { scan: 1 } }), icon: QrCode },
    { title: "Reports", href: "/reports", icon: BarChart3 },
];

export function AppMobileNav() {
    const { isCurrentOrParentUrl } = useCurrentUrl();

    return (
        <nav
            aria-label="Main navigation"
            className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-20px_rgba(15,23,42,0.5)] backdrop-blur-md md:hidden"
        >
            <div className="mx-auto grid max-w-lg grid-cols-4">
                {items.map(({ title, href, icon: Icon }) => {
                    const active = !href.includes("?") && isCurrentOrParentUrl(href);

                    return (
                        <Link
                            key={href}
                            href={href}
                            prefetch
                            aria-current={active ? "page" : undefined}
                            className={cn(
                                "flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                active
                                    ? "text-primary"
                                    : "text-muted-foreground hover:text-foreground",
                            )}
                        >
                            <Icon className={cn("size-5", active && "stroke-[2.5]")} />
                            <span>{title}</span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
