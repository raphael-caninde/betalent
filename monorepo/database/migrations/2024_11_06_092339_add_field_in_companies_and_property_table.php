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
        Schema::table('companies', function (Blueprint $table) {
            //
            $table->string('marital_status')->nullable();
            $table->string('profession')->nullable();

        }) ;

        Schema::table('properties', function (Blueprint $table) {
            //
            $table->string('condominium_manager')->nullable();

        }) ;

        
    }
    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('companies', function (Blueprint $table) {
            //
            $table->dropColumn('marital_status');
            $table->dropColumn('profession');
        });

        Schema::table('properties', function (Blueprint $table) {
            //
            $table->dropColumn('condominium_manager');
        });
    }

};
