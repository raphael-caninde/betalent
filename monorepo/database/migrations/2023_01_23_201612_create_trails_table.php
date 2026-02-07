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
        Schema::create('trails', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained();
            $table->foreignId('property_id')->constrained();
            $table->double('value_paid', 10, 2);
            $table->integer('installments');
            $table->double('balloon_value', 10, 2);
            $table->integer('balloon_amount');
            $table->integer('balloon_interval_month');
            $table->integer('balloon_start_month');
            $table->double('trail_tax', 10, 2);
            $table->double('commission_tax', 10, 2);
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
        Schema::dropIfExists('trails');
    }
};
