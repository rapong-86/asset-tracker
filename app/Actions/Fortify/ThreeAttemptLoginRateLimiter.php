<?php

namespace App\Actions\Fortify;

use Laravel\Fortify\LoginRateLimiter;

class ThreeAttemptLoginRateLimiter extends LoginRateLimiter
{
    public function tooManyAttempts($request): bool
    {
        return $this->attempts($request) >= 3;
    }
}
