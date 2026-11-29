<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Registros de auditoria de conta excluída: anonimizados na exclusão e
     * apagados 12 meses depois (RF-292, §2.23). A data marca quando a conta
     * de que o registro trata deixou de existir.
     */
    public function up(): void
    {
        Schema::table('audit_logs', function (Blueprint $table) {
            $table->timestamp('subject_removed_at')->nullable()->index()->after('details');
        });
    }

    public function down(): void
    {
        Schema::table('audit_logs', function (Blueprint $table) {
            $table->dropColumn('subject_removed_at');
        });
    }
};
