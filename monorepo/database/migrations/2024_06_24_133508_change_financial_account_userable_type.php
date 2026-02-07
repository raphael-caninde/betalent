<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class () extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::table('financial_accounts')
            ->where('userable_type', 'App\Models\Third')
            ->update([
                'userable_type' => 'App\Models\Composition'
            ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::table('financial_accounts')
            ->where('userable_type', 'App\Models\Composition')
            ->update([
                'userable_type' => 'App\Models\Third'
            ]);
    }
};
