<?php

use App\Enums\Tools\AuraCalendar\{CalendarEventReminderTimeEnum, CalendarEventDurationEnum, CalendarEventRecurrenceDurationEnum, CalendarEventRecurrenceTypeEnum, CalendarEventTypeEnum};
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class () extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('aura_calendar_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('patient_id')->nullable()->constrained()->onDelete('cascade');

            $table->string('title');
            $table->text('description')->nullable();
            $table->date('date');
            $table->time('time');
            $table->string('type')->default(CalendarEventTypeEnum::ATENDIMENTO->value);
            $table->float('duration')->default(CalendarEventDurationEnum::MINUTES_50->value);

            $table->string('recurrence_id')->nullable();
            $table->string('recurrence')->default(CalendarEventRecurrenceTypeEnum::WEEKLY->value);
            $table->string('recurrence_duration')->nullable();

            $table->boolean('send_reminder')->default(true);
            $table->string('send_reminder_at')->default(CalendarEventReminderTimeEnum::BEFORE_24H->value);
            $table->boolean('sync_google_calendar')->default(false);

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('aura_calendar_events');
    }
};
