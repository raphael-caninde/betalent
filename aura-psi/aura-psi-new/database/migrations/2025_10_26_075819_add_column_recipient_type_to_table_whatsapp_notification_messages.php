<?php

use App\Enums\Features\Whatsapp\WhatsappMessageRecipientTypesEnum;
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
        Schema::table('whatsapp_notification_messages', function (Blueprint $table) {
            $table->enum('recipient_type', WhatsappMessageRecipientTypesEnum::cases())
                ->after('recipient_phone')
                ->default(WhatsappMessageRecipientTypesEnum::PATIENT->value);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('whatsapp_notification_messages', function (Blueprint $table) {
            //
        });
    }
};
