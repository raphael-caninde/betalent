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
            $table->boolean('show_availabilitie')->default(false);
            
            $table->unsignedBigInteger('construction_id')->nullable();

            $table->foreign('construction_id')->references('id')->on('construction_companies')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('enterprises', function (Blueprint $table) {
            //
           $table->dropColumn('show_availabilitie');
           $table->dropForeign(['construction_id']);
           $table->dropColumn('construction_id');
        });
    }
};
