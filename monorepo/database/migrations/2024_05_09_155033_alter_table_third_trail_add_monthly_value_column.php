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
        Schema::table('third_trail', function (Blueprint $table) {
            $table->double("monthly_value", 10, 2)
                ->default(0)
                ->after("trail_id");
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('third_trail', function (Blueprint $table) {
            $table->dropColumn("monthly_value");
        });
    }
};
