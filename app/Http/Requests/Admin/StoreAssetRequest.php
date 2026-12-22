<?php

namespace App\Http\Requests\Admin;

use App\Models\Asset;
use App\Models\Site;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAssetRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $user = $this->user();

        return $user instanceof User && $user->isAdmin();
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'asset_id' => [
                'required',
                'string',
                'max:50',
                Rule::unique(Asset::class, 'asset_id'),
            ],
            'brand' => ['required', 'string', 'max:100'],
            'asset_type' => ['required', 'string', 'max:100'],
            'location' => [
                'required',
                'integer',
                Rule::exists(Site::class, 'id')->where('is_active', true),
            ],
            'status' => ['required', Rule::in(['Assigned', 'Available', 'Maintenance', 'Retired'])],
            'serial_number' => [
                'nullable',
                'string',
                'max:255',
                Rule::unique(Asset::class, 'serial_number'),
            ],
            'allocation_date' => ['nullable', 'date'],
            'employee_id' => ['nullable', 'string', 'max:50'],
            'employee_name' => ['nullable', 'string', 'max:255'],
        ];
    }
}
