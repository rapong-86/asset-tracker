<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use App\UserRole;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class UserManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_user_management(): void
    {
        $admin = User::factory()->admin()->create();

        $response = $this
            ->actingAs($admin)
            ->get(route('admin.users.index'));

        $response
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/users')
                ->has('users', 1)
                ->has('roles', 2));
    }

    #[DataProvider('roleCases')]
    public function test_admin_can_create_users_with_a_role(UserRole $role): void
    {
        $admin = User::factory()->admin()->create();

        $response = $this
            ->actingAs($admin)
            ->post(route('admin.users.store'), [
                'name' => 'new-user',
                'email' => 'new-user@example.com',
                'password' => 'password',
                'role' => $role->value,
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('admin.users.index'));

        $this->assertDatabaseHas('users', [
            'name' => 'new-user',
            'email' => 'new-user@example.com',
            'role' => $role->value,
        ]);

        $this->assertNotNull(User::where('name', 'new-user')->first()?->email_verified_at);
    }

    public static function roleCases(): array
    {
        return [
            'full admin' => [UserRole::Admin],
            'view assets only' => [UserRole::Viewer],
        ];
    }

    public function test_admin_cannot_create_a_user_with_an_unknown_role(): void
    {
        $admin = User::factory()->admin()->create();

        $response = $this
            ->actingAs($admin)
            ->from(route('admin.users.index'))
            ->post(route('admin.users.store'), [
                'name' => 'new-user',
                'email' => 'new-user@example.com',
                'password' => 'password',
                'role' => 'owner',
            ]);

        $response
            ->assertSessionHasErrors('role')
            ->assertRedirect(route('admin.users.index'));
    }

    public function test_admin_can_delete_a_viewer(): void
    {
        $admin = User::factory()->admin()->create();
        $viewer = User::factory()->viewer()->create();

        $response = $this
            ->actingAs($admin)
            ->delete(route('admin.users.destroy', $viewer));

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('admin.users.index'));

        $this->assertDatabaseMissing('users', ['id' => $viewer->id]);
    }

    public function test_admin_cannot_delete_their_own_account(): void
    {
        $admin = User::factory()->admin()->create();

        $response = $this
            ->actingAs($admin)
            ->delete(route('admin.users.destroy', $admin));

        $response->assertForbidden();
        $this->assertDatabaseHas('users', ['id' => $admin->id]);
    }

    public function test_admin_cannot_delete_the_super_admin_account(): void
    {
        $admin = User::factory()->admin()->create();
        $superAdmin = User::factory()->superAdmin()->create();

        $this->actingAs($admin)
            ->delete(route('admin.users.destroy', $superAdmin))
            ->assertForbidden();

        $this->assertDatabaseHas('users', ['id' => $superAdmin->id]);
    }

    public function test_super_admin_can_transfer_the_role_to_another_admin(): void
    {
        $superAdmin = User::factory()->superAdmin()->create();
        $admin = User::factory()->admin()->create();

        $this->actingAs($superAdmin)
            ->post(route('admin.users.transfer-super-admin'), [
                'target_user_id' => $admin->id,
            ])
            ->assertRedirect(route('admin.users.index'));

        $this->assertFalse($superAdmin->refresh()->isSuperAdmin());
        $this->assertTrue($admin->refresh()->isSuperAdmin());
    }

    public function test_only_super_admin_can_transfer_the_role(): void
    {
        $admin = User::factory()->admin()->create();
        $target = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->post(route('admin.users.transfer-super-admin'), [
                'target_user_id' => $target->id,
            ])
            ->assertForbidden();

        $this->assertFalse($target->refresh()->isSuperAdmin());
    }

    public function test_admin_can_set_a_temporary_password_for_a_user(): void
    {
        $admin = User::factory()->admin()->create();
        $user = User::factory()->viewer()->create();

        $this->actingAs($admin)
            ->put(route('admin.users.password', $user), [
                'password' => 'NewTempPassword123!',
                'password_confirmation' => 'NewTempPassword123!',
            ])
            ->assertRedirect(route('admin.users.index'));

        $this->assertTrue(Hash::check('NewTempPassword123!', $user->refresh()->password));
    }

    public function test_viewer_cannot_set_a_user_password(): void
    {
        $viewer = User::factory()->viewer()->create();
        $target = User::factory()->viewer()->create();

        $this->actingAs($viewer)
            ->put(route('admin.users.password', $target), [
                'password' => 'NewTempPassword123!',
                'password_confirmation' => 'NewTempPassword123!',
            ])
            ->assertForbidden();

        $this->assertTrue(Hash::check('password', $target->refresh()->password));
    }

    public function test_viewers_cannot_create_users(): void
    {
        $viewer = User::factory()->viewer()->create();

        $this
            ->actingAs($viewer)
            ->post(route('admin.users.store'), [
                'name' => 'new-user',
                'email' => 'new-user@example.com',
                'password' => 'password',
                'role' => UserRole::Viewer->value,
            ])
            ->assertForbidden();

        $this->assertDatabaseMissing('users', ['name' => 'new-user']);
    }

    public function test_viewers_cannot_create_sites(): void
    {
        $viewer = User::factory()->viewer()->create();

        $this->actingAs($viewer)
            ->post(route('admin.sites.store'), ['name' => 'NEW SITE'])
            ->assertForbidden();

        $this->assertDatabaseMissing('sites', ['name' => 'NEW SITE']);
    }

    public function test_viewers_cannot_delete_users(): void
    {
        $viewer = User::factory()->viewer()->create();
        $target = User::factory()->viewer()->create();

        $this
            ->actingAs($viewer)
            ->delete(route('admin.users.destroy', $target))
            ->assertForbidden();

        $this->assertDatabaseHas('users', ['id' => $target->id]);
    }

    #[DataProvider('workspaceRoutes')]
    public function test_viewers_can_view_all_workspace_pages(string $routeName): void
    {
        $viewer = User::factory()->viewer()->create();

        $this
            ->actingAs($viewer)
            ->get(route($routeName))
            ->assertOk();
    }

    public static function workspaceRoutes(): array
    {
        return [
            'overview' => ['overview'],
            'dashboard' => ['dashboard'],
            'maintenance' => ['maintenance'],
            'reports' => ['reports'],
            'user management' => ['admin.users.index'],
            'sites' => ['admin.sites.index'],
        ];
    }

    public function test_viewers_can_open_the_assets_page(): void
    {
        $viewer = User::factory()->viewer()->create();

        $this
            ->actingAs($viewer)
            ->get(route('assets.index'))
            ->assertOk();
    }

    public function test_viewers_see_read_only_user_management(): void
    {
        $viewer = User::factory()->viewer()->create();

        $this->actingAs($viewer)
            ->get(route('admin.users.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/users')
                ->where('can_manage', false)
                ->where('can_transfer_super_admin', false));
    }

    public function test_viewers_see_read_only_sites(): void
    {
        $viewer = User::factory()->viewer()->create();

        $this->actingAs($viewer)
            ->get(route('admin.sites.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/sites')
                ->where('can_manage', false));
    }

    public function test_super_admin_can_delete_their_account_after_transferring_the_role(): void
    {
        $superAdmin = User::factory()->superAdmin()->create();
        $replacement = User::factory()->admin()->create();

        $this->actingAs($superAdmin)
            ->post(route('admin.users.transfer-super-admin'), [
                'target_user_id' => $replacement->id,
            ])
            ->assertRedirect(route('admin.users.index'));

        $this->actingAs($superAdmin->refresh())
            ->delete(route('profile.destroy'), ['password' => 'password'])
            ->assertRedirect(route('home'));

        $this->assertNull($superAdmin->fresh());
        $this->assertTrue($replacement->refresh()->isSuperAdmin());
    }

    public function test_users_can_save_their_asset_table_setup(): void
    {
        $admin = User::factory()->admin()->create();
        $columnOrder = [
            'name',
            'category',
            'brand',
            'serial',
            'name_ar',
            'purchase_cost',
            'purchase_date',
            'location',
            'warranty_until',
            'condition',
            'assignee',
            'allocation_date',
            'status',
        ];

        $this
            ->actingAs($admin)
            ->patch(route('account.asset-table.update'), [
                'columnOrder' => $columnOrder,
                'visibleColumns' => ['name', 'category', 'brand', 'status'],
            ])
            ->assertRedirect();

        $this->assertSame([
            'columnOrder' => $columnOrder,
            'visibleColumns' => ['name', 'category', 'brand', 'status'],
        ], $admin->refresh()->asset_table_config);
    }
}
