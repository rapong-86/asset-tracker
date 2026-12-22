<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\DestroyUserRequest;
use App\Http\Requests\Admin\SetUserPasswordRequest;
use App\Http\Requests\Admin\StoreUserRequest;
use App\Http\Requests\Admin\TransferSuperAdminRequest;
use App\Models\User;
use App\UserRole;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $adminCount = User::query()->where('role', UserRole::Admin)->count();
        $currentUser = $request->user();

        abort_unless($currentUser instanceof User, 403);

        return Inertia::render('admin/users', [
            'users' => User::query()
                ->orderBy('name')
                ->get()
                ->map(fn (User $user): array => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role->value,
                    'is_super_admin' => $user->isSuperAdmin(),
                    'can_delete' => $currentUser->isAdmin()
                        && $user->id !== $currentUser->id
                        && ! $user->isSuperAdmin()
                        && ($user->isViewer() || $adminCount > 1),
                ]),
            'roles' => UserRole::options(),
            'can_manage' => $currentUser->isAdmin(),
            'can_transfer_super_admin' => $currentUser->isSuperAdmin(),
        ]);
    }

    public function store(StoreUserRequest $request): RedirectResponse
    {
        $user = User::query()->create($request->validated());
        $user->forceFill(['email_verified_at' => now()])->save();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('User created.'),
        ]);

        return to_route('admin.users.index');
    }

    public function destroy(DestroyUserRequest $request, User $user): RedirectResponse
    {
        $user->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('User deleted.'),
        ]);

        return to_route('admin.users.index');
    }

    public function setPassword(SetUserPasswordRequest $request, User $user): RedirectResponse
    {
        $user->forceFill([
            'password' => $request->validated()['password'],
        ])->save();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Temporary password set.'),
        ]);

        return to_route('admin.users.index');
    }

    public function transferSuperAdmin(TransferSuperAdminRequest $request): RedirectResponse
    {
        $currentUser = $request->user();
        abort_unless($currentUser instanceof User, 403);

        $targetUserId = $request->integer('target_user_id');

        DB::transaction(function () use ($currentUser, $targetUserId): void {
            $users = User::query()
                ->whereKey([$currentUser->id, $targetUserId])
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');
            $currentUser = $users->get($currentUser->id);
            $targetUser = $users->get($targetUserId);

            abort_unless($currentUser instanceof User && $currentUser->isSuperAdmin(), 403);
            abort_unless(
                $targetUser instanceof User
                    && $targetUser->isAdmin()
                    && ! $targetUser->isSuperAdmin()
                    && $targetUser->id !== $currentUser->id,
                403,
            );

            $currentUser->forceFill(['is_super_admin' => false])->save();
            $targetUser->forceFill(['is_super_admin' => true])->save();
        });

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Super admin role transferred.'),
        ]);

        return to_route('admin.users.index');
    }
}
