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
        Schema::table('real_estate_agencies', function (Blueprint $table) {
            //

            $table->dropForeign(['captur_id']);
            $table->foreign('captur_id')->references('id')->on('people')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('real_estate_agencies', function (Blueprint $table) {
            //
            $table->dropForeign(['captur_id']);
            $table->foreign('captur_id')->references('id')->on('capturs')->onDelete('cascade');
        });
    }
};
