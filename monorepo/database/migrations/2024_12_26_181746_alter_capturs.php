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
        Schema::table('capturs', function (Blueprint $table) {
            $table->dropColumn('email');
            $table->dropColumn('description');
            $table->dropColumn(columns: 'cpf');

            $table->unsignedBigInteger('created_by')->nullable();
            $table->unsignedBigInteger('people_id')->nullable();
            $table->unsignedBigInteger('company_id')->nullable();
            
            $table->renameColumn('identification', 'creci');

            $table->foreign('created_by')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('people_id')->references('id')->on('people')->onDelete('cascade');
            $table->foreign('company_id')->references('id')->on('companies')->onDelete('cascade');
            //
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('capturs', function (Blueprint $table) {

            $table->string('email');
            $table->string('description');
            $table->string('cpf');

            $table->renameColumn('creci', 'identification');

            $table->dropForeign(['created_by']);
            $table->dropForeign(['people_id']);
            $table->dropForeign(['company_id']);

            $table->dropColumn(['created_by', 'people_id', 'company_id']);

            //
        });
    }
};
