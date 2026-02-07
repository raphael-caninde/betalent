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
        Schema::table('files', function (Blueprint $table) {
            $table->string('original_name')->nullable()->change();
            $table->string('file_type')->nullable()->change();
            $table->string('filename')->nullable()->change();
            $table->string('path')->nullable()->change();

            $table->text('content')->nullable()->after('original_name');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('files', function (Blueprint $table) {
            $table->string('original_name')->nullable(false)->change();
            $table->string('file_type')->nullable(false)->change();
            $table->string('filename')->nullable(false)->change();
            $table->string('path')->nullable(false)->change();

            $table->dropColumn('content');
        });
    }
};
