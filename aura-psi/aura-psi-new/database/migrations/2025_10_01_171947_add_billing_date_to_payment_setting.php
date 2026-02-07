<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('patient_payment_settings', function (Blueprint $table) {
            $table->integer('billing_date')->nullable()->after('send_billing_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('patient_payment_settings', function (Blueprint $table) {
            $table->dropColumn('billing_date');
        });
    }
};
