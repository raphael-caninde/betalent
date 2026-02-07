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
        Schema::create('subscriptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->uuid('tool_id');
            $table->string('tool_key');
            $table->string('asaas_id');
            $table->string('customer');
            $table->string('cycle');
            $table->decimal('value', 12, 2);
            $table->string('nextDueDate');
            $table->string('description');
            $table->string('billingType');
            $table->string('status');
            $table->string('dateCreated');
            $table->timestamp('expires_at');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('subscriptions');
    }
};
