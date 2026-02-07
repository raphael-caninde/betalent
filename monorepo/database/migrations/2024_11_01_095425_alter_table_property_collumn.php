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
        Schema::table("properties", function (Blueprint $table) {

            $table->string('name')->nullable()->change();
            $table->string('solar_position')->nullable()->change();
            $table->string('projected_value')->nullable()->change();
            $table->string('grill')->nullable()->change();
            $table->string('balcony')->nullable()->change();
            $table->string('bathroom_number')->nullable()->change();

            $table->foreignId('created_by')
                ->nullable()
                ->constrained('users');


        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table("properties", function (Blueprint $table) {

            $table->dropForeign(['created_by']);

            $table->dropColumn('created_by');

            $table->string('name')->nullable(false)->change();
            $table->string('solar_position')->nullable(false)->change();
            $table->string('projected_value')->nullable(false)->change();
            $table->string('grill')->nullable(false)->change();
            $table->string('balcony')->nullable(false)->change();
            $table->string('bathroom_number')->nullable(false)->change();
        });
    }
};
