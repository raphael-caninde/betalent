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
        Schema::table('enterprises', function (Blueprint $table) {
            $table->string('units_min_size')->default(0);
            $table->string('units_max_size')->default(0);
            $table->string('units_min_bedroom')->default(0);
            $table->string('units_max_bedroom')->default(0);
            $table->string('units_min_bathroom')->default(0);
            $table->string('units_max_bathroom')->default(0);
            $table->string('units_min_bathroom_suites')->default(0);
            $table->string('units_max_bathroom_suites')->default(0);
            $table->string('units_min_parking')->default(0);
            $table->string('units_max_parking')->default(0);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('enterprises', function (Blueprint $table) {
            $table->dropColumn('units_min_size');
            $table->dropColumn('units_max_size');
            $table->dropColumn('units_min_bedroom');
            $table->dropColumn('units_max_bedroom');
            $table->dropColumn('units_min_bathroom');
            $table->dropColumn('units_max_bathroom');
            $table->dropColumn('units_min_bathroom_suites');
            $table->dropColumn('units_max_bathroom_suites');
            $table->dropColumn('units_min_parking');
            $table->dropColumn('units_max_parking');
        });
    }
};
