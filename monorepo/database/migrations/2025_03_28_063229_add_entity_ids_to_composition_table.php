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
        Schema::table('compositions', function (Blueprint $table) {
            $table->unsignedBigInteger('seller_id')->nullable()->after('id');
            $table->unsignedBigInteger('real_estate_id')->nullable()->after('seller_id');
            $table->unsignedBigInteger('company_id')->nullable()->after('real_estate_id');
            
            $table->foreign('seller_id')->references('id')->on('people')->onDelete('set null');
            $table->foreign('real_estate_id')->references('id')->on('people')->onDelete('set null');
            $table->foreign('company_id')->references('id')->on('companies')->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('compositions', function (Blueprint $table) {
            $table->dropForeign(['seller_id']);
            $table->dropForeign(['real_estate_id']);
            $table->dropForeign(['company_id']);
            
            $table->dropColumn(['seller_id', 'real_estate_id', 'company_id']);
        });
    }
};
