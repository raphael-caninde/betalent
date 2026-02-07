<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class () extends Migration {
    public function up(): void
    {
        Schema::table('patients', function (Blueprint $table) {
            $table->date('birth_date')->nullable()->after('phone');
            $table->string('state', 2)->nullable()->after('birth_date');
            $table->string('city', 100)->nullable()->after('state');
            $table->string('document', 11)->nullable()->unique()->after('city');
            $table->boolean('completed_data')
                ->nullable()
                ->default(false)->after('document');
        });
    }

    public function down(): void
    {
        Schema::table('patients', function (Blueprint $table) {
            $table->dropColumn(['birth_date', 'state', 'city', 'document', 'completed_data']);
        });
    }
};
