<?php

namespace Database\Factories;

use App\Domain\Accounts\Actions\AcceptCurrentPolicies;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'username' => fake()->unique()->regexify('[a-z][a-z0-9]{7}'),
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            // Conta confirmada já passou pela etapa do primeiro acesso (RF-392)
            'profile_onboarded_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'remember_token' => Str::random(10),
            'two_factor_secret' => null,
            'two_factor_recovery_codes' => null,
            'two_factor_confirmed_at' => null,
        ];
    }

    /**
     * Contas novas já aceitaram as versões em vigor dos Termos e da
     * Privacidade, como no cadastro (RF-013).
     */
    public function configure(): static
    {
        return $this->afterCreating(
            fn (User $user) => app(AcceptCurrentPolicies::class)->handle($user),
        );
    }

    /**
     * Conta que ainda não aceitou as versões em vigor (novo aceite, D73). Roda
     * depois do aceite do configure() e o desfaz.
     */
    public function withoutAcceptedPolicies(): static
    {
        return $this->afterCreating(fn (User $user) => $user->policyAcceptances()->delete());
    }

    /**
     * Indicate that the model's email address should be unverified.
     */
    public function unverified(): static
    {
        return $this->state(fn (array $attributes) => [
            'email_verified_at' => null,
            'profile_onboarded_at' => null,
        ]);
    }

    /**
     * A administradora (D56). Sem o 2FA confirmado, o painel pede a ativação;
     * combine com withTwoFactor() para entrar direto.
     */
    public function admin(): static
    {
        return $this->state(fn (array $attributes) => [
            'is_admin' => true,
        ]);
    }

    /**
     * Indicate that the model has two-factor authentication configured.
     */
    public function withTwoFactor(): static
    {
        return $this->state(fn (array $attributes) => [
            'two_factor_secret' => encrypt('secret'),
            'two_factor_recovery_codes' => encrypt(json_encode(['recovery-code-1'])),
            'two_factor_confirmed_at' => now(),
        ]);
    }
}
