<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class () extends Migration {
    public function up(): void
    {
        Schema::create('simulations', function (Blueprint $table) {
            $table->id();
            $table->string('slug');
            $table->string('enterprise_description');
            $table->string('property_description');
            $table->string('property_value');
            $table->string('property_value_projected');
            $table->integer('installments');
            $table->integer('balloons');
            $table->string('balloons_value');
            $table->string('installment_value');
            $table->string('seller_installment_value');
            $table->string('client_name');
            $table->string('client_contact');
            $table->date('valid_until');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('simulations');
    }
};
