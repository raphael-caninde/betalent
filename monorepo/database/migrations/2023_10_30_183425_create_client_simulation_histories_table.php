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
        Schema::create('client_simulation_histories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained();
            $table->double('monthly_income', 10, 2);
            $table->integer('installment_number');
            $table->double('property_value', 10, 2);
            $table->double('installment_expectation', 10, 2);
            $table->double('act_value', 10, 2)->nullable();
            $table->integer('balloon_total')->nullable();
            $table->double('balloon_value', 10, 2)->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('contact_client_simulation_histories');
    }
};
