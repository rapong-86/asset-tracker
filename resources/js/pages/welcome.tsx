import { Form, Head } from "@inertiajs/react";
import { LockKeyhole, Monitor, Moon, Package, Sun } from "lucide-react";
import { useAppearance } from "@/hooks/use-appearance";
import InputError from "@/components/input-error";
import PasswordInput from "@/components/password-input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { store } from "@/routes/login";

export default function Welcome() {
    const { appearance, updateAppearance } = useAppearance();
    const nextAppearance =
        appearance === "light" ? "dark" : appearance === "dark" ? "system" : "light";

    return (
        <>
            <Head title="Asset Tracker login" />
            <main className="relative flex min-h-screen items-center justify-center bg-slate-100 px-5 py-12 transition-colors dark:bg-slate-950">
                <button
                    type="button"
                    onClick={() => updateAppearance(nextAppearance)}
                    className="absolute top-4 right-4 flex size-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                    aria-label={`Switch theme. Current theme: ${appearance}`}
                    title={`Theme: ${appearance}`}
                >
                    {appearance === "light" ? (
                        <Sun className="size-5" />
                    ) : appearance === "dark" ? (
                        <Moon className="size-5" />
                    ) : (
                        <Monitor className="size-5" />
                    )}
                </button>
                <div className="w-full max-w-md">
                    <div className="mb-8 text-center">
                        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-950/40">
                            <Package className="size-7" />
                        </div>
                        <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                            Asset Tracker
                        </h1>
                        <p className="mt-2 text-sm text-slate-400">
                            Internal asset management portal
                        </p>
                    </div>

                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-8 dark:border-slate-700 dark:bg-slate-900">
                        <div className="flex items-center gap-3">
                            <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                <LockKeyhole className="size-5" />
                            </span>
                            <div>
                                <h2 className="text-xl font-semibold text-slate-950 dark:text-white">
                                    Company login
                                </h2>
                                <p className="text-sm text-slate-500">
                                    Sign in with your assigned account
                                </p>
                            </div>
                        </div>

                        <Form
                            {...store.form()}
                            resetOnSuccess={["password"]}
                            className="mt-7 flex flex-col gap-5"
                        >
                            {({ processing, errors }) => (
                                <>
                                    <div className="grid gap-2">
                                        <Label htmlFor="name">Username</Label>
                                        <Input
                                            id="name"
                                            name="name"
                                            type="text"
                                            required
                                            autoFocus
                                            autoComplete="username"
                                            placeholder="Username"
                                        />
                                        <InputError message={errors.name} />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="password">Password</Label>
                                        <PasswordInput
                                            id="password"
                                            name="password"
                                            required
                                            autoComplete="current-password"
                                            placeholder="Password"
                                        />
                                        <InputError message={errors.password} />
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <Checkbox id="remember" name="remember" />
                                        <Label htmlFor="remember">Remember me</Label>
                                    </div>

                                    <Button
                                        type="submit"
                                        size="lg"
                                        className="w-full"
                                        disabled={processing}
                                    >
                                        {processing && <Spinner />}
                                        Log in
                                    </Button>
                                </>
                            )}
                        </Form>
                    </section>

                    <p className="mt-6 text-center text-xs text-slate-500">
                        Authorized company personnel only
                    </p>
                </div>
            </main>
        </>
    );
}
