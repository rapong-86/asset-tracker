<?php

namespace Tests\Feature;

use App\Models\Asset;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AttentionRequiredTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_assets_with_maintenance_status(): void
    {
        $admin = User::factory()->admin()->create();
        $this->createAttentionAssets();

        $this->actingAs($admin)
            ->get(route('attention-required.show', ['issue' => 'maintenance']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('attention-required')
                ->where('issue', 'maintenance')
                ->has('assets', 1)
                ->where('assets.0.id', 'A-MAINT')
                ->where('assets.0.condition', 'Battery needs replacement'));
    }

    public function test_admin_can_view_assets_without_serial_numbers(): void
    {
        $admin = User::factory()->admin()->create();
        $this->createAttentionAssets();

        $this->actingAs($admin)
            ->get(route('attention-required.show', ['issue' => 'missing-serial']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('attention-required')
                ->where('issue', 'missing-serial')
                ->has('assets', 1)
                ->where('assets.0.id', 'A-MISSING'));
    }

    public function test_admin_can_view_unassigned_assets(): void
    {
        $admin = User::factory()->admin()->create();
        $this->createAttentionAssets();

        $this->actingAs($admin)
            ->get(route('attention-required.show', ['issue' => 'unassigned']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('attention-required')
                ->where('issue', 'unassigned')
                ->has('assets', 2)
                ->where('assets.0.id', 'A-MISSING')
                ->where('assets.1.id', 'A-UNASSIGNED'));
    }

    public function test_unknown_attention_issue_returns_not_found(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->get(route('attention-required.show', ['issue' => 'unknown']))
            ->assertNotFound();
    }

    public function test_guest_is_redirected_to_login(): void
    {
        $this->get(route('attention-required.show', ['issue' => 'maintenance']))
            ->assertRedirect(route('login'));
    }

    private function createAttentionAssets(): void
    {
        Asset::query()->create([
            'asset_id' => 'A-MAINT',
            'asset_type' => 'Laptop',
            'name_en' => 'Maintenance laptop',
            'serial_number' => 'SERIAL-MAINT',
            'description' => 'Battery needs replacement',
            'employee' => 'Alex Morgan',
            'location' => 'Head Office',
            'status' => 'Maintenance',
        ]);

        Asset::query()->create([
            'asset_id' => 'A-MISSING',
            'asset_type' => 'Monitor',
            'name_en' => 'Monitor without serial',
            'serial_number' => null,
            'employee' => null,
            'location' => 'Head Office',
            'status' => 'Available',
        ]);

        Asset::query()->create([
            'asset_id' => 'A-UNASSIGNED',
            'asset_type' => 'Keyboard',
            'name_en' => 'Unassigned keyboard',
            'serial_number' => 'SERIAL-UNASSIGNED',
            'employee' => null,
            'location' => 'Warehouse',
            'status' => 'Available',
        ]);
    }
}
