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
        Schema::table('properties', function (Blueprint $table) {
            $table->string('photo_url')->nullable();
            $table->decimal('condo_value', 10, 2)->nullable();
            $table->decimal('property_tax_value', 10, 2)->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('properties', function (Blueprint $table) {
            $table->dropColumn('photo_url');
            $table->dropColumn('condo_value');
            $table->dropColumn('property_tax_value');
        });
    }
};
