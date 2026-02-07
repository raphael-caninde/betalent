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
        Schema::create('third_trail', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('third_id');
            $table->foreign('third_id')->references('id')->on('thirdies');
            $table->unsignedBigInteger('trail_id');
            $table->foreign('trail_id')->references('id')->on('trails');
            $table->double('percentage', 3, 1);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('third_trails');
    }
};
