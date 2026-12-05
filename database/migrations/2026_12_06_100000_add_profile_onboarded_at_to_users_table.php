<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Quando a pessoa passou pela etapa "Deixe o perfil com a sua cara"
     * (RF-392), salvando ou pulando. Quem já confirmou o e-mail antes dela
     * existir não a vê.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->timestamp('profile_onboarded_at')->nullable()->after('cover_path');
        });

        DB::table('users')->whereNotNull('email_verified_at')->update(['profile_onboarded_at' => now()]);
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('profile_onboarded_at');
        });
    }
};
