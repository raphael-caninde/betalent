<?php

use App\Enums\Features\Whatsapp\WhatsappMessageStatusEnum;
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
        Schema::create('whatsapp_notification_messages', function (Blueprint $table) {
            $table->id();

            // Relaciona AuraCalendarEvents/Others
            $table->nullableMorphs('related');

            $table->foreignId('user_id')->nullable()->constrained('users')->onDelete('set null');
            $table->foreignId('patient_id')->nullable()->constrained('patients')->onDelete('set null');

            $table->string('message_type'); // 'presence_confirmation', 'reminder', etc.
            $table->string('sender_phone')->nullable();
            $table->string('recipient_phone');
            $table->string('wa_message_id')->nullable();
            $table->string('template_name')->nullable();
            $table->enum('status', WhatsappMessageStatusEnum::cases())->default(WhatsappMessageStatusEnum::PENDING->value);
            
            $table->timestamp('sent_at')->nullable();
            $table->timestamp('delivered_at')->nullable();
            $table->timestamp('read_at')->nullable();
            $table->timestamp('responded_at')->nullable();

            $table->json('response_data')->nullable();
            
            $table->timestamps();

            // Índices para performance nas consultas mais comuns
            $table->index(['user_id', 'patient_id']);
            $table->index(['related_type', 'related_id'], 'whatsapp_related_idx');
            $table->index('wa_message_id');
            $table->index('recipient_phone');
            $table->index('status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('whatsapp_notification_messages');
    }
};
