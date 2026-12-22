<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Illuminate\Support\Facades\Artisan::command('app:make-admin', function () {
    $email = env('ADMIN_EMAIL');
    $password = env('ADMIN_PASSWORD');

    if (! $email || ! $password || App\Models\User::where('email', $email)->exists()) {
        return;
    }

    (new App\Models\User)->forceFill([
        'name' => 'admin',
        'email' => $email,
        'password' => Illuminate\Support\Facades\Hash::make($password),
        'role' => 'admin',
        'is_super_admin' => true,
        'email_verified_at' => now(),
    ])->save();
})->purpose('Create the first admin from environment variables');
