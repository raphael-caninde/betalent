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
        Schema::table('splits', function (Blueprint $table) {
            $table->unsignedBigInteger('composition_id')->nullable()->after('ticket_id');
            $table->foreign('composition_id')->references('id')->on('compositions');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('splits', function (Blueprint $table) {
            $table->dropForeign(['composition_id']);
            $table->dropColumn('composition_id');
        });
    }
};
