<?php

namespace App\Http\Requests\Admin;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;

class DestroyUserRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $currentUser = $this->user();
        $targetUser = $this->route('user');

        if (! $currentUser instanceof User || ! $currentUser->isAdmin()) {
            return false;
        }

        if (! $targetUser instanceof User || $targetUser->is($currentUser)) {
            return false;
        }

        if ($targetUser->isSuperAdmin()) {
            return false;
        }

        if ($targetUser->isViewer()) {
            return true;
        }

        return User::query()
            ->where('role', 'admin')
            ->whereKeyNot($targetUser->id)
            ->exists();
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            //
        ];
    }
}
