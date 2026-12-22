<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreSiteRequest;
use App\Models\Site;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SiteController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);

        return Inertia::render('admin/sites', [
            'sites' => Site::query()
                ->orderBy('name')
                ->get()
                ->map(fn (Site $site): array => [
                    'id' => $site->id,
                    'name' => $site->name,
                    'is_active' => $site->is_active,
                ]),
            'can_manage' => $user->isAdmin(),
        ]);
    }

    public function store(StoreSiteRequest $request): RedirectResponse
    {
        Site::query()->create([
            'name' => strtoupper($request->string('name')->trim()->toString()),
            'is_active' => $request->boolean('is_active', true),
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Site added successfully.'),
        ]);

        return to_route('admin.sites.index');
    }
}
