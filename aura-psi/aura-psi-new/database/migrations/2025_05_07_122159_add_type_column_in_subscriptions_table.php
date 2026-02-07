<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\{DB, Schema};

return new class () extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Passo 1: Adiciona a coluna como nullable
        Schema::table('subscriptions', function (Blueprint $table) {
            $table->string('type')->nullable()->default('trial');
        });

        // Passo 2: Atualiza os registros existentes com base na lógica de valor
        DB::statement("UPDATE subscriptions SET type = CASE WHEN value = 0.00 THEN 'trial' ELSE 'billed' END");

        // Passo 3: Torna a coluna não nula (se necessário)
        Schema::table('subscriptions', function (Blueprint $table) {
            $table->string('type')->default('trial')->nullable(false)->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('subscriptions', function (Blueprint $table) {
            $table->dropColumn('type');
        });
    }
};
