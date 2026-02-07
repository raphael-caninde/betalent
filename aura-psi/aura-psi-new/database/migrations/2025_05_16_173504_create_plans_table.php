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
        Schema::create('plans', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('plan_id_external')->nullable();
            $table->string('name');
            $table->string('description');
            $table->string('price');
            $table->string('duration')->nullable();
            $table->integer('interval')
                ->default(1)
                ->comment('Periodicidade da cobrança (por exemplo, 1 para mensal)');
            $table->integer('repeats')
                ->nullable()
                ->comment('Quantas cobranças devem ser geradas para esse plano.');
            $table->string('status', 15)->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('plans');
    }
};
