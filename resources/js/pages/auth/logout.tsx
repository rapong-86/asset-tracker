import { Head, Link } from "@inertiajs/react";
import { LogOut } from "lucide-react";
import { logout } from "@/routes";
import { Button } from "@/components/ui/button";

export default function Logout() {
    return (
        <>
            <Head title="Log out" />
            <div className="grid gap-6 text-center">
                <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-950">
                    <LogOut className="size-6" />
                </div>
                <div>
                    <h1 className="text-xl font-semibold">Log out of Asset Tracker?</h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        You will need to log in again to access your asset workspace.
                    </p>
                </div>
                <div className="grid gap-3">
                    <Button asChild>
                        <Link href={logout()} method="post" as="button">
                            Log out
                        </Link>
                    </Button>
                    <Button variant="outline" asChild>
                        <Link href="/dashboard">Stay logged in</Link>
                    </Button>
                </div>
            </div>
        </>
    );
}

Logout.layout = {
    title: "Log out",
    description: "Confirm that you want to end your current session",
};
