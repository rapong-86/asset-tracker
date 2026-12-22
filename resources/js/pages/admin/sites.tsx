import { Form, Head } from "@inertiajs/react";
import { Building2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import InputError from "@/components/input-error";

type Site = {
    id: number;
    name: string;
    is_active: boolean;
};

export default function Sites({ sites, can_manage }: { sites: Site[]; can_manage: boolean }) {
    return (
        <>
            <Head title="Sites" />
            <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
                <div>
                    <p className="text-sm font-medium text-indigo-600">Administration</p>
                    <h1 className="mt-1 text-3xl font-bold tracking-tight">Sites</h1>
                    <p className="mt-2 text-muted-foreground">
                        Manage locations available for asset allocation.
                    </p>
                </div>

                {can_manage && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Plus className="size-5 text-indigo-600" />
                                Add site
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Form
                                action="/admin/sites"
                                method="post"
                                resetOnSuccess
                                className="grid gap-4 sm:grid-cols-[1fr_auto]"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        <div className="grid gap-2">
                                            <Label htmlFor="site-name">Site name</Label>
                                            <Input
                                                id="site-name"
                                                name="name"
                                                required
                                                placeholder="Example: HEAD OFFICE"
                                            />
                                            <InputError message={errors.name} />
                                        </div>
                                        <Button
                                            type="submit"
                                            className="self-end"
                                            disabled={processing}
                                        >
                                            {processing && <Spinner />}
                                            Add site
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
                            <Building2 className="size-5 text-indigo-600" />
                            Available sites
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {sites.map((site) => (
                                <div
                                    key={site.id}
                                    className="flex items-center gap-3 rounded-lg border p-4"
                                >
                                    <Checkbox checked={site.is_active} disabled />
                                    <div>
                                        <p className="font-medium">{site.name}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {site.is_active ? "Active" : "Inactive"}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

Sites.layout = {
    breadcrumbs: [
        { title: "Overview", href: "/overview" },
        { title: "Sites", href: "/admin/sites" },
    ],
};
