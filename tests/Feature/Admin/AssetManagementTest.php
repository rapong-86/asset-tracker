<?php

namespace Tests\Feature\Admin;

use App\Models\Asset;
use App\Models\Site;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AssetManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_an_asset(): void
    {
        $admin = User::factory()->admin()->create();
        $site = Site::query()->create(['name' => 'HEAD OFFICE', 'is_active' => true]);

        $response = $this
            ->actingAs($admin)
            ->post(route('assets.store'), [
                'asset_id' => 'A-900',
                'brand' => 'Dell',
                'asset_type' => 'Monitor',
                'location' => $site->id,
                'status' => 'Available',
                'serial_number' => 'DELL-900',
                'allocation_date' => '2026-12-15',
            ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('assets', [
            'asset_id' => 'A-900',
            'brand' => 'Dell',
            'asset_type' => 'Monitor',
            'location' => 'HEAD OFFICE',
            'status' => 'Available',
            'serial_number' => 'DELL-900',
        ]);
    }

    public function test_asset_id_and_serial_number_must_be_unique(): void
    {
        $admin = User::factory()->admin()->create();
        $tph = Site::query()->create(['name' => 'TPH', 'is_active' => true]);
        $mbm = Site::query()->create(['name' => 'MBM', 'is_active' => true]);

        $this->actingAs($admin)->post(route('assets.store'), [
            'asset_id' => 'A-901',
            'brand' => 'Lenovo',
            'asset_type' => 'Laptop',
            'location' => $tph->id,
            'status' => 'Assigned',
            'serial_number' => 'LEN-901',
            'allocation_date' => '2026-12-15',
        ])->assertRedirect();

        $this->actingAs($admin)->from(route('assets.index'))->post(route('assets.store'), [
            'asset_id' => 'A-901',
            'brand' => 'Dell',
            'asset_type' => 'Monitor',
            'location' => $mbm->id,
            'status' => 'Available',
            'serial_number' => 'LEN-901',
            'allocation_date' => null,
        ])->assertSessionHasErrors(['asset_id', 'serial_number']);
    }

    public function test_viewer_cannot_create_an_asset(): void
    {
        $viewer = User::factory()->viewer()->create();
        $site = Site::query()->create(['name' => 'MBM', 'is_active' => true]);

        $this->actingAs($viewer)->post(route('assets.store'), [
            'asset_id' => 'A-902',
            'brand' => 'Dell',
            'asset_type' => 'Monitor',
            'location' => $site->id,
            'status' => 'Available',
        ])->assertForbidden();
    }

    public function test_asset_id_resolves_to_the_asset_page(): void
    {
        $admin = User::factory()->admin()->create();
        $site = Site::query()->create(['name' => 'HEAD OFFICE', 'is_active' => true]);

        $this->actingAs($admin)->post(route('assets.store'), [
            'asset_id' => 'A-QR-900',
            'brand' => 'Dell',
            'asset_type' => 'Monitor',
            'location' => $site->id,
            'status' => 'Available',
            'serial_number' => 'QR-900',
        ])->assertRedirect();

        $this->actingAs($admin)
            ->get(route('assets.show', ['asset' => 'A-QR-900']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('assets/show')
                ->where('asset.id', 'A-QR-900'));
    }
}
