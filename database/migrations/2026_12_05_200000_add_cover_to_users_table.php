<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Capa do perfil (RF-391, D118) e a versão 1.1 da Política de
     * privacidade, que passa a citar capa e cor entre os dados públicos do
     * perfil. A versão nova pede novo aceite (RF-013).
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('cover_path')->nullable()->after('avatar_color');
        });

        DB::table('policy_versions')->insert([
            'type' => 'privacy',
            'version' => '1.1',
            'draft' => true,
            'published_at' => now(),
        ]);
    }

    public function down(): void
    {
        $version = DB::table('policy_versions')->where('type', 'privacy')->where('version', '1.1')->value('id');

        if ($version !== null) {
            DB::table('policy_acceptances')->where('policy_version_id', $version)->delete();
            DB::table('policy_versions')->where('id', $version)->delete();
        }

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('cover_path');
        });
    }
};
