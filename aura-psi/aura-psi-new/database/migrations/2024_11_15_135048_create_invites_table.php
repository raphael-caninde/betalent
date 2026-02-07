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
        Schema::create('invites', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')
                ->constrained('users')
                ->onDelete('cascade');//quem enviou o convite

            $table->string('invitee_email')->unique(); //quem recebeu o convite
            $table->integer('invitee_user')->nullable();
            $table->boolean('subscribed')->default(false);
            $table->string('token')->unique()->nullable();
            $table->boolean('accepted')->default(false); // status do convite
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('invites');
    }
};
