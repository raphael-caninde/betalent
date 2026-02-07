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
        Schema::create('tools', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name')->unique();
            $table->string('title')->unique();
            $table->string('slug')->unique();
            $table->string('avatar')->nullable();
            $table->string('short_description')->nullable();
            $table->text('description')->nullable();
            $table->string('preview_1')->nullable();
            $table->string('preview_2')->nullable();
            $table->string('preview_3')->nullable();
            $table->boolean('is_free')->default(false);
            $table->decimal('price', 8, 2)->default(0);
            $table->string('key')->unique();
            $table->text('icon')->nullable();
            $table->string('route')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tools');
    }
};
