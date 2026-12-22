<?php

use App\Http\Controllers\Admin\AssetController;
use App\Http\Controllers\Admin\SiteController;
use App\Http\Controllers\Admin\UserController;
use App\Models\Asset;
use App\Models\Site;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth', 'verified', 'role:admin,viewer'])->group(function () {
    Route::get('/overview', function () {
        return Inertia::render('overview', [
            'assets' => Asset::query()->orderBy('asset_id')->get()
                ->map(fn (Asset $asset) => $asset->frontendData()),
        ]);
    })->name('overview');

    Route::get('/attention-required/{issue}', function (string $issue) {
        $assets = Asset::query()->orderBy('asset_id')->get()
            ->map(fn (Asset $asset) => $asset->frontendData());

        $attentionAssets = match ($issue) {
            'maintenance' => $assets->filter(fn (array $asset): bool => $asset['status'] === 'Maintenance'),
            'missing-serial' => $assets->filter(fn (array $asset): bool => $asset['serial'] === 'Not recorded'),
            'unassigned' => $assets->filter(fn (array $asset): bool => $asset['assignee'] === null),
            default => abort(404),
        };

        return Inertia::render('attention-required', [
            'issue' => $issue,
            'assets' => $attentionAssets->values(),
        ]);
    })->name('attention-required.show');

    Route::get('/dashboard', function () {
        return Inertia::render('overview', [
            'assets' => Asset::query()->orderBy('asset_id')->get()
                ->map(fn (Asset $asset) => $asset->frontendData()),
        ]);
    })->name('dashboard');

    Route::get('/maintenance', function () {
        return Inertia::render('maintenance', [
            'assets' => Asset::query()->orderBy('asset_id')->get()
                ->map(fn (Asset $asset) => $asset->frontendData()),
        ]);
    })->name('maintenance');

    Route::get('/reports', function () {
        return Inertia::render('reports', [
            'assets' => Asset::query()->orderBy('asset_id')->get()
                ->map(fn (Asset $asset) => $asset->frontendData()),
        ]);
    })->name('reports');

    Route::resource('admin/users', UserController::class)
        ->only(['index', 'store', 'destroy'])
        ->names('admin.users');

    Route::put('/admin/users/{user}/password', [UserController::class, 'setPassword'])
        ->name('admin.users.password');

    Route::post('/admin/users/transfer-super-admin', [UserController::class, 'transferSuperAdmin'])
        ->name('admin.users.transfer-super-admin');

    Route::post('/assets', [AssetController::class, 'store'])->name('assets.store');

    Route::resource('admin/sites', SiteController::class)
        ->only(['index', 'store'])
        ->names('admin.sites');
});

Route::middleware(['auth', 'verified', 'role:admin,viewer'])->group(function () {
    Route::patch('/account/asset-table', function (Request $request) {
        $columnKeys = [
            'name',
            'name_ar',
            'category',
            'serial',
            'brand',
            'purchase_cost',
            'purchase_date',
            'location',
            'warranty_until',
            'condition',
            'assignee',
            'allocation_date',
            'status',
        ];

        $validated = $request->validate([
            'columnOrder' => ['required', 'array', 'size:13'],
            'columnOrder.*' => ['required', 'string', 'distinct', Rule::in($columnKeys)],
            'visibleColumns' => ['required', 'array'],
            'visibleColumns.*' => ['required', 'string', Rule::in($columnKeys)],
        ]);

        $request->user()->update([
            'asset_table_config' => [
                'columnOrder' => array_values(array_unique($validated['columnOrder'])),
                'visibleColumns' => array_values(array_unique($validated['visibleColumns'])),
            ],
        ]);

        return back();
    })->name('account.asset-table.update');

    Route::get('/assets', function () {
        return Inertia::render('assets/index', [
            'assets' => Asset::query()->orderBy('asset_id')->get()
                ->map(fn (Asset $asset) => $asset->frontendData()),
            'sites' => Site::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name']),
        ]);
    })->name('assets.index');

    Route::get('/assets/{asset}', function (string $asset) {
        $record = Asset::query()->where('asset_id', $asset)->firstOrFail();

        return Inertia::render('assets/show', [
            'asset' => $record->frontendData(),
        ]);
    })->name('assets.show');

    Route::inertia('/logout', 'auth/logout')->name('logout.page');
});

require __DIR__.'/settings.php';
