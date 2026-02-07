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
        Schema::dropIfExists('invites');
        Schema::dropIfExists('wait_lists');
        Schema::dropIfExists('register_invites');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::create('invites', function (Blueprint $table) {
            $table->id();
            $table->timestamps();
        });

        Schema::create('wait_lists', function (Blueprint $table) {
            $table->id();
            $table->timestamps();
        });

        Schema::create('register_invites', function (Blueprint $table) {
            $table->id();
            $table->timestamps();
        });
    }
};
