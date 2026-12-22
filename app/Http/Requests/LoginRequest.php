<?php

namespace App\Http\Requests;

use Laravel\Fortify\Http\Requests\LoginRequest as FortifyLoginRequest;

class LoginRequest extends FortifyLoginRequest
{
    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'name' => ['required_without:email', 'string'],
            'email' => ['required_without:name', 'string'],
            'password' => ['required', 'string'],
            'remember' => ['sometimes'],
        ];
    }
}
