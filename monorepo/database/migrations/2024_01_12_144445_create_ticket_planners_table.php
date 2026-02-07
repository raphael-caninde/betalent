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
        Schema::create('ticket_planners', function (Blueprint $table) {
            $table->id();
            $table->foreignId('trail_id')->constrained();
            $table->foreignId('ticket_type_id')->constrained();
            $table->date('due_date');
            $table->double('value', 10, 2);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ticket_planners');
    }
};
