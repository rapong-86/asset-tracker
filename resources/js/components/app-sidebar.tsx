import { Link } from "@inertiajs/react";
import {
    BarChart3,
    Building2,
    LayoutDashboard,
    Moon,
    Package,
    Sun,
    Users,
    Wrench,
} from "lucide-react";
import AppLogo from "@/components/app-logo";
import { NavFooter } from "@/components/nav-footer";
import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import { useAppearance } from "@/hooks/use-appearance";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";
import type { NavItem } from "@/types";

const workspaceNavItems: NavItem[] = [
    {
        title: "Overview",
        href: "/overview",
        icon: LayoutDashboard,
    },
    {
        title: "Assets",
        href: "/assets",
        icon: Package,
    },
    {
        title: "Maintenance",
        href: "/maintenance",
        icon: Wrench,
    },
    {
        title: "Reports",
        href: "/reports",
        icon: BarChart3,
    },
    {
        title: "Users",
        href: "/admin/users",
        icon: Users,
    },
    {
        title: "Sites",
        href: "/admin/sites",
        icon: Building2,
    },
];

const footerNavItems: NavItem[] = [];

export function AppSidebar() {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === "dark";
    const themeAction = isDark ? "Light mode" : "Dark mode";

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/overview" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={workspaceNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            type="button"
                            onClick={() => updateAppearance(isDark ? "light" : "dark")}
                            aria-label={`Switch to ${themeAction.toLowerCase()}`}
                            tooltip={themeAction}
                        >
                            {isDark ? <Sun /> : <Moon />}
                            <span>{themeAction}</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
