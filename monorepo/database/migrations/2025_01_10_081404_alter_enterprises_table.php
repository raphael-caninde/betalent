<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('enterprises', function (Blueprint $table) {
            //

            $table->integer('units_min_size')->change();
            $table->integer('units_max_size')->change();
            $table->integer('units_min_bedroom')->change();
            $table->integer('units_max_bedroom')->change();
            $table->integer('units_min_bathroom')->change();
            $table->integer('units_max_bathroom')->change();
            $table->integer('units_min_bathroom_suites')->change();
            $table->integer('units_max_bathroom_suites')->change();
            $table->integer('units_min_parking')->change();
            $table->integer('units_max_parking')->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('enterprises', function (Blueprint $table) {
            //

            $table->string('units_min_size')->change();
            $table->string('units_max_size')->change();
            $table->string('units_min_bedroom')->change();
            $table->string('units_max_bedroom')->change();
            $table->string('units_min_bathroom')->change();
            $table->string('units_max_bathroom')->change();
            $table->string('units_min_bathroom_suites')->change();
            $table->string('units_max_bathroom_suites')->change();
            $table->string('units_min_parking')->change();
            $table->string('units_max_parking')->change();
        });
    }
};
