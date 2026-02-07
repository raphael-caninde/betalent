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
        Schema::table('subscriptions', function (Blueprint $table) {
            $table->dropColumn([
                'tool_id',
                'tool_key',
                'asaas_id',
                'customer',
                'cycle',
                'inveted_count',
                'nextDueDate',
                'dateCreated',
                'billingType',
                'discount_value',
                'invoiceUrl',
                'type',
            ]);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('subscriptions', function (Blueprint $table) {
            $table->uuid('tool_id')->nullable();
            $table->string('tool_key')->nullable();
            $table->string('asaas_id')->nullable();
            $table->string('customer')->nullable();
            $table->string('cycle')->nullable();
            $table->integer('inveted_count')->nullable();
            $table->string('nextDueDate')->nullable();
            $table->string('dateCreated')->nullable();
            $table->string('billingType')->nullable();
            $table->string('discount_value')->nullable();
            $table->string('invoiceUrl')->nullable();
            $table->string('type')->nullable();
        });
    }

};
