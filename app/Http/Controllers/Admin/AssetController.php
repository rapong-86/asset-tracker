<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreAssetRequest;
use App\Models\Asset;
use App\Models\Site;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class AssetController extends Controller
{
    public function store(StoreAssetRequest $request): RedirectResponse
    {
        $employeeId = $request->string('employee_id')->trim()->toString();
        $employeeName = $request->string('employee_name')->trim()->toString();
        $employee = null;

        if ($employeeId !== '' || $employeeName !== '') {
            $employee = trim($employeeId.($employeeId !== '' && $employeeName !== '' ? ' - ' : '').$employeeName);
        }

        Asset::query()->create([
            'asset_id' => $request->string('asset_id')->trim()->toString(),
            'brand' => $request->string('brand')->trim()->toString(),
            'asset_type' => $request->string('asset_type')->trim()->toString(),
            'location' => Site::query()
                ->whereKey($request->integer('location'))
                ->value('name'),
            'status' => $request->string('status')->toString(),
            'serial_number' => $request->filled('serial_number')
                ? $request->string('serial_number')->trim()->toString()
                : null,
            'allocation_date' => $request->date('allocation_date'),
            'employee_id' => $employeeId !== '' ? $employeeId : null,
            'employee_name' => $employeeName !== '' ? $employeeName : null,
            'name_en' => $request->filled('brand')
                ? $request->string('brand')->trim()->toString()
                : $request->string('asset_id')->trim()->toString(),
            'employee' => $employee,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Asset added successfully.'),
        ]);

        return back();
    }
}
