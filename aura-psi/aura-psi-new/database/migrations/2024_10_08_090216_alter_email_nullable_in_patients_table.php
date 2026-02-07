<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class () extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('patients', function (Blueprint $table) {
            // Remove a constraint unique
            $table->dropUnique('patients_email_unique');

            // Alterar a coluna para nullable
            $table->string('email')->nullable()->change();

            // Adicionar novamente a constraint unique
            $table->unique('email');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('patients', function (Blueprint $table) {
            // Remove a constraint unique
            $table->dropUnique('patients_email_unique');

            // Reverter a coluna para não nullable
            $table->string('email')->nullable(false)->change();

            // Adicionar novamente a constraint unique
            $table->unique('email');
        });
    }
};
