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
        Schema::table('client_simulation_histories', function (Blueprint $table) {
            //

            $table->dropForeign(['client_id']);
            $table->renameColumn('client_id', 'person_id');
            $table->foreign('person_id')->references('id')->on('people')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('client_simulation_histories', function (Blueprint $table) {
            //

            $table->dropForeign(['person_id']);
            $table->renameColumn('person_id', 'client_id');
            $table->foreign('client_id')->references('id')->on('clients')->onDelete('cascade');
        });
    }
};
