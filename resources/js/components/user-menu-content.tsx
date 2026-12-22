import { Link, router } from "@inertiajs/react";
import { LogOut, Monitor, Moon, Settings, Sun } from "lucide-react";
import {
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { UserInfo } from "@/components/user-info";
import { useMobileNavigation } from "@/hooks/use-mobile-navigation";
import { edit } from "@/routes/profile";
import { useAppearance } from "@/hooks/use-appearance";
import type { User } from "@/types";

type Props = {
    user: User;
};

export function UserMenuContent({ user }: Props) {
    const cleanup = useMobileNavigation();
    const { appearance, updateAppearance } = useAppearance();

    const handleLogout = () => {
        cleanup();
        router.flushAll();
    };

    return (
        <>
            <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                    <UserInfo user={user} showEmail={true} />
                </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
                <DropdownMenuItem
                    onSelect={() => {
                        updateAppearance(
                            appearance === "light"
                                ? "dark"
                                : appearance === "dark"
                                  ? "system"
                                  : "light",
                        );
                    }}
                >
                    {appearance === "light" ? (
                        <Sun className="mr-2" />
                    ) : appearance === "dark" ? (
                        <Moon className="mr-2" />
                    ) : (
                        <Monitor className="mr-2" />
                    )}
                    Theme:{" "}
                    {appearance === "system" ? "System" : appearance === "dark" ? "Dark" : "Light"}
                </DropdownMenuItem>
            </DropdownMenuGroup>
            {user.role === "admin" && (
                <>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                        <DropdownMenuItem asChild>
                            <Link
                                className="block w-full cursor-pointer"
                                href={edit()}
                                prefetch
                                onClick={cleanup}
                            >
                                <Settings className="mr-2" />
                                Settings
                            </Link>
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                </>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
                <Link
                    className="block w-full cursor-pointer"
                    href="/logout"
                    onClick={handleLogout}
                    data-test="logout-button"
                >
                    <LogOut className="mr-2" />
                    Log out
                </Link>
            </DropdownMenuItem>
        </>
    );
}
