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
        Schema::table('companies', function (Blueprint $table) {
            $table->string('social_reason')->nullable()->change();
            $table->string('cnpj')->nullable()->change();
            $table->string('phone')->nullable()->change();
            $table->string('company_type')->nullable()->change();
            $table->string('pix_type')->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('companies', function (Blueprint $table) {
            $table->string('social_reason')->change();
            $table->string('cnpj')->change();
            $table->string('phone')->change();
            $table->string('company_type')->change();
            $table->string('pix_type')->change();
        });
    }
};
