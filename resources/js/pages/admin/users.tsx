import { Form, Head } from "@inertiajs/react";
import { ShieldCheck, Trash2, UserPlus, Users } from "lucide-react";
import { useState } from "react";
import {
    destroy,
    setPassword,
    store,
    transferSuperAdmin,
} from "@/actions/App/Http/Controllers/Admin/UserController";
import InputError from "@/components/input-error";
import PasswordInput from "@/components/password-input";
import { Badge } from "@/components/ui/badge";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";

type ManagedUser = {
    id: number;
    name: string;
    email: string;
    role: "admin" | "viewer";
    is_super_admin: boolean;
    can_delete: boolean;
};

type RoleOption = {
    value: "admin" | "viewer";
    label: string;
};

type Props = {
    users: ManagedUser[];
    roles: RoleOption[];
    can_manage: boolean;
    can_transfer_super_admin: boolean;
};

export default function UserManagement({
    users,
    roles,
    can_manage,
    can_transfer_super_admin,
}: Props) {
    const [deleteTarget, setDeleteTarget] = useState<ManagedUser | null>(null);
    const [passwordTarget, setPasswordTarget] = useState<ManagedUser | null>(null);
    const [transferTarget, setTransferTarget] = useState<ManagedUser | null>(null);

    return (
        <>
            <Head title="User management" />
            <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
                <div>
                    <p className="text-sm font-medium text-indigo-600">Administration</p>
                    <h1 className="mt-1 text-3xl font-bold tracking-tight">User management</h1>
                    <p className="mt-2 text-muted-foreground">
                        View company users and manage account access.
                    </p>
                </div>

                {can_manage && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <UserPlus className="size-5 text-indigo-600" />
                                Add a user
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Form
                                {...store.form()}
                                resetOnSuccess
                                className="grid gap-4 md:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_1fr_auto]"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        <div className="grid gap-2">
                                            <Label htmlFor="name">Username</Label>
                                            <Input
                                                id="name"
                                                name="name"
                                                required
                                                autoComplete="username"
                                                placeholder="username"
                                            />
                                            <InputError message={errors.name} />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="email">Email</Label>
                                            <Input
                                                id="email"
                                                name="email"
                                                type="email"
                                                required
                                                autoComplete="email"
                                                placeholder="user@company.com"
                                            />
                                            <InputError message={errors.email} />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="password">Password</Label>
                                            <PasswordInput
                                                id="password"
                                                name="password"
                                                required
                                                autoComplete="new-password"
                                                placeholder="Temporary password"
                                            />
                                            <InputError message={errors.password} />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="role">Role</Label>
                                            <select
                                                id="role"
                                                name="role"
                                                defaultValue="viewer"
                                                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                                            >
                                                {roles.map((role) => (
                                                    <option key={role.value} value={role.value}>
                                                        {role.label}
                                                    </option>
                                                ))}
                                            </select>
                                            <InputError message={errors.role} />
                                        </div>

                                        <Button
                                            type="submit"
                                            className="self-end"
                                            disabled={processing}
                                        >
                                            {processing && <Spinner />}
                                            Add user
                                        </Button>
                                    </>
                                )}
                            </Form>
                        </CardContent>
                    </Card>
                )}

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="size-5 text-indigo-600" />
                            Company users
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3 md:hidden">
                            {users.map((user) => (
                                <div
                                    key={user.id}
                                    className="rounded-xl border bg-card p-4 shadow-sm"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="truncate font-semibold">{user.name}</p>
                                            <p className="mt-1 break-all text-sm text-muted-foreground">
                                                {user.email}
                                            </p>
                                        </div>
                                        <Badge
                                            variant="outline"
                                            className={
                                                user.role === "admin"
                                                    ? "shrink-0 border-indigo-200 bg-indigo-50 text-indigo-700"
                                                    : "shrink-0 border-emerald-200 bg-emerald-50 text-emerald-700"
                                            }
                                        >
                                            {user.is_super_admin
                                                ? "Super admin"
                                                : (roles.find((role) => role.value === user.role)
                                                      ?.label ?? user.role)}
                                        </Badge>
                                    </div>
                                    <div className="mt-4 border-t pt-3">
                                        {!can_manage ? (
                                            <span className="text-xs text-muted-foreground">
                                                View only
                                            </span>
                                        ) : (
                                            <div className="flex flex-wrap gap-2">
                                                {(!user.is_super_admin ||
                                                    can_transfer_super_admin) && (
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        className="min-h-10"
                                                        onClick={() => setPasswordTarget(user)}
                                                    >
                                                        Reset password
                                                    </Button>
                                                )}
                                                {can_transfer_super_admin &&
                                                    user.role === "admin" &&
                                                    !user.is_super_admin && (
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            className="min-h-10"
                                                            onClick={() => setTransferTarget(user)}
                                                        >
                                                            Transfer super admin
                                                        </Button>
                                                    )}
                                                {user.can_delete && (
                                                    <Button
                                                        type="button"
                                                        variant="destructive"
                                                        size="sm"
                                                        className="min-h-10"
                                                        onClick={() => setDeleteTarget(user)}
                                                    >
                                                        <Trash2 />
                                                        Delete
                                                    </Button>
                                                )}
                                                {!user.can_delete && !can_transfer_super_admin && (
                                                    <span className="text-xs text-muted-foreground">
                                                        Protected
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full min-w-[680px] text-left text-sm">
                                <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
                                    <tr>
                                        <th className="px-4 py-3 font-medium">Username</th>
                                        <th className="px-4 py-3 font-medium">Email</th>
                                        <th className="px-4 py-3 font-medium">Permission</th>
                                        <th className="w-24 px-4 py-3 font-medium">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {users.map((user) => (
                                        <tr key={user.id}>
                                            <td className="px-4 py-4 font-medium">{user.name}</td>
                                            <td className="px-4 py-4 text-muted-foreground">
                                                {user.email}
                                            </td>
                                            <td className="px-4 py-4">
                                                <Badge
                                                    variant="outline"
                                                    className={
                                                        user.role === "admin"
                                                            ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                                                            : "border-emerald-200 bg-emerald-50 text-emerald-700"
                                                    }
                                                >
                                                    {user.role === "admin" ? (
                                                        <ShieldCheck />
                                                    ) : (
                                                        <Users />
                                                    )}
                                                    {user.is_super_admin
                                                        ? "Super admin"
                                                        : (roles.find(
                                                              (role) => role.value === user.role,
                                                          )?.label ?? user.role)}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-4">
                                                {!can_manage ? (
                                                    <span className="text-xs text-muted-foreground">
                                                        View only
                                                    </span>
                                                ) : (
                                                    <div className="flex flex-wrap gap-2">
                                                        {(!user.is_super_admin ||
                                                            can_transfer_super_admin) && (
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() =>
                                                                    setPasswordTarget(user)
                                                                }
                                                            >
                                                                Reset password
                                                            </Button>
                                                        )}
                                                        {can_transfer_super_admin &&
                                                            user.role === "admin" &&
                                                            !user.is_super_admin && (
                                                                <Button
                                                                    type="button"
                                                                    variant="outline"
                                                                    size="sm"
                                                                    onClick={() =>
                                                                        setTransferTarget(user)
                                                                    }
                                                                >
                                                                    Transfer super admin
                                                                </Button>
                                                            )}
                                                        {user.can_delete && (
                                                            <Button
                                                                type="button"
                                                                variant="destructive"
                                                                size="sm"
                                                                onClick={() =>
                                                                    setDeleteTarget(user)
                                                                }
                                                            >
                                                                <Trash2 />
                                                                Delete
                                                            </Button>
                                                        )}
                                                        {!user.can_delete &&
                                                            !can_transfer_super_admin && (
                                                                <span className="text-xs text-muted-foreground">
                                                                    Protected
                                                                </span>
                                                            )}
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Dialog
                open={deleteTarget !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setDeleteTarget(null);
                    }
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete this user permanently?</DialogTitle>
                        <DialogDescription>
                            This action cannot be undone. The account for{" "}
                            <span className="font-medium text-foreground">
                                {deleteTarget?.name}
                            </span>{" "}
                            will be permanently deleted.
                        </DialogDescription>
                    </DialogHeader>
                    {deleteTarget && (
                        <Form
                            {...destroy.form(deleteTarget.id)}
                            onSuccess={() => setDeleteTarget(null)}
                        >
                            {({ processing }) => (
                                <DialogFooter>
                                    <DialogClose asChild>
                                        <Button type="button" variant="outline">
                                            Cancel
                                        </Button>
                                    </DialogClose>
                                    <Button
                                        type="submit"
                                        variant="destructive"
                                        disabled={processing}
                                    >
                                        {processing && <Spinner />}
                                        Permanently delete
                                    </Button>
                                </DialogFooter>
                            )}
                        </Form>
                    )}
                </DialogContent>
            </Dialog>

            <Dialog
                open={passwordTarget !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPasswordTarget(null);
                    }
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Set a temporary password</DialogTitle>
                        <DialogDescription>
                            Set a new password for {passwordTarget?.name}. Share it with the user
                            securely.
                        </DialogDescription>
                    </DialogHeader>
                    {passwordTarget && (
                        <Form
                            {...setPassword.form(passwordTarget.id)}
                            onSuccess={() => setPasswordTarget(null)}
                            className="space-y-4"
                        >
                            {({ processing, errors }) => (
                                <>
                                    <div className="grid gap-2">
                                        <Label htmlFor="temporary-password">New password</Label>
                                        <PasswordInput
                                            id="temporary-password"
                                            name="password"
                                            required
                                            autoComplete="new-password"
                                        />
                                        <InputError message={errors.password} />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="temporary-password-confirmation">
                                            Confirm password
                                        </Label>
                                        <PasswordInput
                                            id="temporary-password-confirmation"
                                            name="password_confirmation"
                                            required
                                            autoComplete="new-password"
                                        />
                                    </div>
                                    <DialogFooter>
                                        <DialogClose asChild>
                                            <Button type="button" variant="outline">
                                                Cancel
                                            </Button>
                                        </DialogClose>
                                        <Button type="submit" disabled={processing}>
                                            {processing && <Spinner />}
                                            Save password
                                        </Button>
                                    </DialogFooter>
                                </>
                            )}
                        </Form>
                    )}
                </DialogContent>
            </Dialog>

            <Dialog
                open={transferTarget !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setTransferTarget(null);
                    }
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Transfer super admin role?</DialogTitle>
                        <DialogDescription>
                            {transferTarget?.name} will become the super admin. You will no longer
                            have super-admin privileges and can delete your account afterward.
                        </DialogDescription>
                    </DialogHeader>
                    {transferTarget && (
                        <Form
                            {...transferSuperAdmin.form()}
                            onSuccess={() => setTransferTarget(null)}
                        >
                            {({ processing }) => (
                                <>
                                    <input
                                        type="hidden"
                                        name="target_user_id"
                                        value={transferTarget.id}
                                    />
                                    <DialogFooter>
                                        <DialogClose asChild>
                                            <Button type="button" variant="outline">
                                                Cancel
                                            </Button>
                                        </DialogClose>
                                        <Button type="submit" disabled={processing}>
                                            {processing && <Spinner />}
                                            Confirm transfer
                                        </Button>
                                    </DialogFooter>
                                </>
                            )}
                        </Form>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}

UserManagement.layout = {
    breadcrumbs: [
        { title: "Overview", href: "/" },
        { title: "User management", href: "/admin/users" },
    ],
};
