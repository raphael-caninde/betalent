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
        Schema::table('compositions', function (Blueprint $table) {
            $table->json('transfer_data')->after('type');
            $table->string('transfer_type')->default('PIX')->after('type');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('compositions', function (Blueprint $table) {
            $table->dropColumn('transfer_type');
            $table->dropColumn('transfer_data');
        });
    }
};
