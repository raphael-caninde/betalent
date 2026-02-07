<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class () extends Migration {
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('tickets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('trail_id')->constrained();
            $table->foreignId('ticket_type_id')->constrained();
            $table->string('status');
            $table->date('due_date');
            $table->double('value', 10, 2);
            $table->integer('number');
            $table->string('gateway')->nullable();
            $table->string('gateway_id')->nullable();
            $table->string('payment_url')->nullable();
            $table->timestamp('payment_date')->nullable();
            $table->json('data')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('tickets');
    }
};
