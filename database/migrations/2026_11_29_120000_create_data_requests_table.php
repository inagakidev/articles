<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Pedidos de titulares sobre os próprios dados (LGPD, RF-384 a RF-389).
     * Sem conta: o pedido guarda nome e e-mail e só começa depois que o
     * e-mail é confirmado.
     */
    public function up(): void
    {
        Schema::create('data_requests', function (Blueprint $table) {
            $table->id();
            // "LGPD-2026-0142", preenchido logo depois de criar (RF-387)
            $table->string('protocol', 20)->nullable()->unique();
            $table->string('type', 20);
            $table->string('name', 120);
            $table->string('email', 254);
            $table->text('details')->nullable();
            $table->string('locale', 5);
            $table->string('status', 30);
            $table->timestamp('confirmed_at')->nullable();
            $table->text('answer')->nullable();
            $table->foreignId('answered_by_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('answered_at')->nullable();
            $table->timestamps();

            $table->index(['status', 'confirmed_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('data_requests');
    }
};
