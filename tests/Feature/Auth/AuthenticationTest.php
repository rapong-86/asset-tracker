<?php

namespace Tests\Feature\Auth;

use App\Models\Asset;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Fortify\Features;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_screen_can_be_rendered()
    {
        $response = $this->get(route('login'));

        $response->assertOk();
    }

    public function test_users_can_authenticate_using_the_login_screen()
    {
        $user = User::factory()->admin()->create();

        $response = $this->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'password',
        ]);

        $this->assertAuthenticated();
        $response->assertRedirect(route('dashboard', absolute: false));
    }

    public function test_login_returns_user_to_scanned_asset_url()
    {
        Asset::query()->create([
            'asset_id' => 'A-SCAN-100',
            'asset_type' => 'Laptop',
            'name_en' => 'Dell Laptop',
            'status' => 'Available',
        ]);

        $this->get('/assets/A-SCAN-100')
            ->assertRedirect(route('login'));

        $user = User::factory()->viewer()->create();

        $response = $this->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'password',
        ]);

        $this->assertAuthenticatedAs($user);
        $response->assertRedirect('/assets/A-SCAN-100');
    }

    public function test_users_with_two_factor_enabled_are_redirected_to_two_factor_challenge()
    {
        $this->skipUnlessFortifyHas(Features::twoFactorAuthentication());

        Features::twoFactorAuthentication([
            'confirm' => true,
            'confirmPassword' => true,
        ]);

        $user = User::factory()->withTwoFactor()->create();

        $response = $this->post(route('login'), [
            'email' => $user->email,
            'password' => 'password',
        ]);

        $response->assertRedirect(route('two-factor.login'));
        $response->assertSessionHas('login.id', $user->id);
        $this->assertGuest();
    }

    public function test_users_can_not_authenticate_with_invalid_password()
    {
        $user = User::factory()->create();

        $this->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'wrong-password',
        ]);

        $this->assertGuest();
    }

    public function test_viewers_are_redirected_to_the_assets_page()
    {
        $user = User::factory()->viewer()->create();

        $response = $this->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'password',
        ]);

        $this->assertAuthenticatedAs($user);
        $response->assertRedirect(route('assets.index', absolute: false));
    }

    public function test_users_can_logout()
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post(route('logout'));

        $response->assertRedirect(route('login'));

        $this->assertGuest();

        $this->get(route('login'))->assertOk();
    }

    public function test_users_must_wait_one_minute_after_three_incorrect_login_attempts()
    {
        $user = User::factory()->create();
        $credentials = [
            'name' => $user->name,
            'password' => 'wrong-password',
        ];

        foreach (range(1, 3) as $attempt) {
            $this->post(route('login.store'), $credentials)
                ->assertSessionHasErrors('name');
        }

        $response = $this->post(route('login.store'), $credentials);

        $response->assertRedirect()->assertSessionHasErrors('name');
        $this->assertStringContainsString(
            'Please try again in',
            session('errors')->getBag('default')->first('name'),
        );

        $this->travel(61)->seconds();

        $this->post(route('login.store'), $credentials)
            ->assertSessionHasErrors('name');
    }
}
