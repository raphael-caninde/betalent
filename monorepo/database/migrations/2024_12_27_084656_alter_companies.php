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
        Schema::table('companies', function (Blueprint $table) {
            //
            $table->string('creci');
            $table->unsignedBigInteger('responsible_id')->nullable();
            $table->unsignedBigInteger('created_by')->nullable(); 
            $table->unsignedBigInteger('bank_account_id')->nullable();
            $table->string('fantasy_name')->nullable()->change(); 

            $table->foreign('created_by')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('responsible_id')->references('id')->on('people')->onDelete('cascade');
            $table->foreign('bank_account_id')->references('id')->on('bank_accounts')->onDelete('cascade');

            $table->dropColumn(['birthdate', 'profession', 'marital_status', 'pix_type', 'pix']);

        });

           
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('companies', function (Blueprint $table) {
            //
            $table->dropForeign(['responsible_id']);
            $table->dropForeign(['created_by']);
            $table->dropForeign(['bank_account_id']);
            $table->string('fantasy_name')->nullable(false)->change();

            $table->dropColumn(['created_by', 'responsible_id', 'creci', 'bank_account_id']);

            $table->string('birthdate');
            $table->string('profession');
            $table->string('marital_status');
            $table->string('pix_type');
            $table->string('pix');
            
        });
    }
};
