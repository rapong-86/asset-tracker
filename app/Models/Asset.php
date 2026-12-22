<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Model;

/**
 * @property CarbonImmutable|null $purchase_date
 * @property CarbonImmutable|null $warranty_end_date
 * @property CarbonImmutable|null $allocation_date
 * @property string|null $employee_id
 * @property string|null $employee_name
 * @property string|null $employee_id
 * @property string|null $employee_name
 */
class Asset extends Model
{
    protected $fillable = [
        'asset_id',
        'asset_type',
        'name_en',
        'name_ar',
        'serial_number',
        'brand',
        'purchase_cost',
        'purchase_date',
        'location',
        'warranty_end_date',
        'description',
        'employee',
        'employee_id',
        'employee_name',
        'employee_id',
        'employee_name',
        'allocation_date',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'purchase_cost' => 'decimal:2',
            'purchase_date' => 'date',
            'warranty_end_date' => 'date',
            'allocation_date' => 'date',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function frontendData(): array
    {
        $purchaseCost = $this->purchase_cost === null
            ? 'Not recorded'
            : '$'.number_format((float) $this->purchase_cost, 2);

        return [
            'id' => $this->asset_id,
            'name' => $this->name_en,
            'category' => $this->asset_type,
            'name_ar' => $this->name_ar ?: 'Not recorded',
            'model' => $this->name_ar ?: $this->brand ?: 'Not recorded',
            'serial' => $this->serial_number ?: 'Not recorded',
            'brand' => $this->brand,
            'status' => $this->status,
            'assignee' => $this->employee,
            'employee_id' => $this->employee_id,
            'employee_name' => $this->employee_name,
            'location' => $this->location ?: 'Not recorded',
            'purchase_date' => $this->purchase_date?->format('d M Y') ?? 'Not recorded',
            'purchase_cost' => $purchaseCost,
            'warranty_until' => $this->warranty_end_date?->format('d M Y') ?? 'Not recorded',
            'condition' => $this->description ?: 'Not recorded',
            'allocation_date' => $this->allocation_date?->format('d M Y') ?? 'Not recorded',
            'history' => $this->lifecycleHistory(),
        ];
    }

    /**
     * @return array<int, array<string, string>>
     */
    private function lifecycleHistory(): array
    {
        $history = [];

        if ($this->allocation_date !== null && $this->employee !== null) {
            $history[] = [
                'type' => 'Allocated',
                'detail' => $this->employee,
                'date' => $this->allocation_date->format('d M Y'),
            ];
        }

        if ($this->purchase_date !== null) {
            $history[] = [
                'type' => 'Purchased',
                'detail' => $this->name_en,
                'date' => $this->purchase_date->format('d M Y'),
            ];
        }

        if ($this->description !== null && trim($this->description) !== '') {
            $history[] = [
                'type' => 'Record note',
                'detail' => $this->description,
                'date' => $this->allocation_date?->format('d M Y')
                    ?? $this->purchase_date?->format('d M Y')
                    ?? 'Not dated',
            ];
        }

        return $history;
    }
}
