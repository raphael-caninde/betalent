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
        Schema::table('appointments', function (Blueprint $table) {
            $table->index('date');
            $table->index('start_time');
            $table->index('notify_status');
            $table->index('status');

            // Índice composto (opcional, mas útil para buscas combinadas)
            $table->index(['date', 'status', 'notify_status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('appointments', function (Blueprint $table) {
            $table->dropIndex(['date']);
            $table->dropIndex(['start_time']);
            $table->dropIndex(['notify_status']);
            $table->dropIndex(['status']);

            // Remover o índice composto
            $table->dropIndex(['date', 'status', 'notify_status']);
        });
    }
};
