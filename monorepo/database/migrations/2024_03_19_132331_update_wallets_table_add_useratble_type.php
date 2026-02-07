<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class () extends Migration {
    public const TABLE = 'wallets';

    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::table(self::TABLE)
            ->update(['userable_type' => 'App\Models\Client']);
    }
};
