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
        Schema::create('properties', function (Blueprint $table) {
            $table->id();
            $table->foreignId('enterprise_id')->constrained();
            $table->string('status')->index();
            $table->string('name');
            $table->longText('description');
            $table->double('value', 10, 2);
            $table->double('projected_value', 10, 2);
            $table->double('square_meter', 5, 2);
            $table->string('solar_position');
            $table->string('floor');
            $table->string('grill');
            $table->string('balcony');
            $table->integer('parking_number');
            $table->integer('bedroom_number');
            $table->integer('bathroom_number');
            $table->integer('suites_number');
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
        Schema::dropIfExists('properties');
    }
};
