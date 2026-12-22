import { Form, Head } from "@inertiajs/react";
import { useState } from "react";
import InputError from "@/components/input-error";
import PasswordInput from "@/components/password-input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { store } from "@/routes/login";
/* @chisel-passkeys */
import PasskeyVerify from "@/components/passkey-verify";
/* @end-chisel-passkeys */

type Props = {
    status?: string;
};

export default function Login({ status }: Props) {
    const [showPasswordHelp, setShowPasswordHelp] = useState(false);
    const [showAccountHelp, setShowAccountHelp] = useState(false);

    return (
        <>
            <Head title="Log in" />

            {/* @chisel-passkeys */}
            <PasskeyVerify />
            {/* @end-chisel-passkeys */}

            <Form {...store.form()} resetOnSuccess={["password"]} className="flex flex-col gap-6">
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-6">
                            <div className="grid gap-2">
                                <Label htmlFor="name">Username</Label>
                                <Input
                                    id="name"
                                    type="text"
                                    name="name"
                                    required
                                    autoFocus
                                    tabIndex={1}
                                    autoComplete="username"
                                    placeholder="Username"
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="grid gap-2">
                                <div className="flex items-center">
                                    <Label htmlFor="password">Password</Label>
                                    <button
                                        type="button"
                                        className="ml-auto text-sm text-muted-foreground underline-offset-4 hover:underline"
                                        onClick={() => setShowPasswordHelp(true)}
                                    >
                                        Forgot your password? Contact admin.
                                    </button>
                                </div>
                                <PasswordInput
                                    id="password"
                                    name="password"
                                    required
                                    tabIndex={2}
                                    autoComplete="current-password"
                                    placeholder="Password"
                                />
                                <InputError message={errors.password} />
                            </div>

                            <div className="flex items-center space-x-3">
                                <Checkbox id="remember" name="remember" tabIndex={3} />
                                <Label htmlFor="remember">Remember me</Label>
                            </div>

                            <Button
                                type="submit"
                                className="mt-4 w-full"
                                tabIndex={4}
                                disabled={processing}
                                data-test="login-button"
                            >
                                {processing && <Spinner />}
                                Log in
                            </Button>
                        </div>

                        <button
                            type="button"
                            className="text-center text-sm text-muted-foreground underline-offset-4 hover:underline"
                            onClick={() => setShowAccountHelp(true)}
                        >
                            Don't have an account?
                        </button>

                        {showPasswordHelp && (
                            <div className="rounded-md border border-indigo-200 bg-indigo-50 p-3 text-center text-sm text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-300">
                                Contact your admin to reset your password.
                            </div>
                        )}

                        {showAccountHelp && (
                            <div className="rounded-md border border-indigo-200 bg-indigo-50 p-3 text-center text-sm text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-300">
                                Contact your admin to create an account.
                            </div>
                        )}
                    </>
                )}
            </Form>

            {status && (
                <div className="mb-4 text-center text-sm font-medium text-green-600">{status}</div>
            )}
        </>
    );
}

Login.layout = {
    title: "Log in to your account",
    description: "Enter your email and password below to log in",
};
