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
        Schema::table('feedbacks_and_suggestions', function (Blueprint $table) {
            $table->boolean('winner')->default(false);
            $table->text('how_to_use')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('feedbacks_and_suggestions', function (Blueprint $table) {
            $table->dropColumn('winner');
            $table->text('how_to_use')->nullable();
        });
    }
};
