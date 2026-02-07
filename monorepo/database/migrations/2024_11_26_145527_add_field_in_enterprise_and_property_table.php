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
            $table->integer('delivery_year')->nullable();

        }) ;

        Schema::table('properties', function (Blueprint $table) {
            $table->string('type')->nullable();

        }) ;
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('enterprises', function (Blueprint $table) {
            $table->dropColumn('delivery_year');
        });

        Schema::table('properties', function (Blueprint $table) {
            $table->dropColumn('condominium_managertype');
        });
    }
};
