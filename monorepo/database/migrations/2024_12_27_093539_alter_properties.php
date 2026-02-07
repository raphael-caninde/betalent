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
            //
            $table->dropForeign(['captur_id']);
            $table->unsignedBigInteger('address_id')->nullable();

            $table->foreign('captur_id')->references('id')->on('people')->onDelete('cascade');
            $table->foreign('address_id')->references('id')->on('addresses')->onDelete('cascade');

            
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('properties', function (Blueprint $table) {
            //
            $table->dropForeign(['captur_id']);
            $table->dropForeign(['address_id']);

            $table->dropColumn(columns: 'address_id');
            $table->foreign('captur_id')->references('id')->on('capturs')->onDelete('cascade');
        });
    }
};
