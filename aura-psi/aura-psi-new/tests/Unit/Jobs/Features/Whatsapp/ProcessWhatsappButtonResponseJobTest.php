<?php

namespace Tests\Unit\Jobs\Features\Whatsapp;

use App\Enums\Features\Whatsapp\WhatsappMessageButtonsEnum;
use App\Enums\Features\Whatsapp\WhatsappMessageStatusEnum;
use App\Enums\Tools\AuraCalendar\CalendarEventStatusEnum;
use App\Jobs\Features\Whatsapp\ProcessWhatsappButtonResponseJob;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Models\Tools\Notifications\WhatsappNotificationMessage;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Tests\TestCase;

class ProcessWhatsappButtonResponseJobTest extends TestCase
{
    use RefreshDatabase;

    public function test_handles_confirm_button_successfully(): void
    {
        // Arrange
        Queue::fake();
        
        $appointment = AuraCalendarEvent::factory()->create([
            'status' => CalendarEventStatusEnum::PENDING->value,
        ]);
        
        $message = WhatsappNotificationMessage::factory()->create([
            'wa_message_id' => 'test_message_id',
            'related_id' => $appointment->id,
            'status' => WhatsappMessageStatusEnum::SENT->value,
        ]);

        $timestamp = now()->timestamp;
        
        // Act
        $job = new ProcessWhatsappButtonResponseJob(
            'test_message_id',
            'sender_123',
            WhatsappMessageButtonsEnum::CONFIRM->value,
            $timestamp
        );
        
        $job->handle();

        // Assert
        $appointment->refresh();
        $message->refresh();
        
        $this->assertEquals(CalendarEventStatusEnum::CONFIRMED->value, $appointment->status);
        $this->assertEquals(WhatsappMessageStatusEnum::RESPONDED->value, $message->status);
        $this->assertNotNull($message->responded_at);
    }

    public function test_handles_reschedule_button_successfully(): void
    {
        // Arrange
        Queue::fake();
        
        $appointment = AuraCalendarEvent::factory()->create([
            'status' => CalendarEventStatusEnum::PENDING->value,
        ]);
        
        $message = WhatsappNotificationMessage::factory()->create([
            'wa_message_id' => 'test_message_id',
            'related_id' => $appointment->id,
            'status' => WhatsappMessageStatusEnum::SENT->value,
        ]);

        $timestamp = now()->timestamp;
        
        // Act
        $job = new ProcessWhatsappButtonResponseJob(
            'test_message_id',
            'sender_123',
            WhatsappMessageButtonsEnum::RESCHEDULE_REQUEST->value,
            $timestamp
        );
        
        $job->handle();

        // Assert
        $appointment->refresh();
        $message->refresh();
        
        $this->assertEquals(CalendarEventStatusEnum::PATIENT_WANTS_TO_RESCHEDULE->value, $appointment->status);
        $this->assertEquals(WhatsappMessageStatusEnum::RESPONDED->value, $message->status);
        $this->assertNotNull($message->responded_at);
    }

    public function test_handles_support_button_successfully(): void
    {
        // Arrange
        Queue::fake();
        
        $message = WhatsappNotificationMessage::factory()->create([
            'wa_message_id' => 'test_message_id',
            'status' => WhatsappMessageStatusEnum::SENT->value,
        ]);

        $timestamp = now()->timestamp;
        
        // Act
        $job = new ProcessWhatsappButtonResponseJob(
            'test_message_id',
            'sender_123',
            WhatsappMessageButtonsEnum::SUPPORT_REQUEST->value,
            $timestamp
        );
        
        $job->handle();

        // Assert
        $message->refresh();
        
        $this->assertEquals(WhatsappMessageStatusEnum::RESPONDED->value, $message->status);
        $this->assertNotNull($message->responded_at);
    }

    public function test_throws_exception_when_message_not_found(): void
    {
        // Arrange
        $timestamp = now()->timestamp;
        
        $job = new ProcessWhatsappButtonResponseJob(
            'non_existent_message_id',
            'sender_123',
            WhatsappMessageButtonsEnum::CONFIRM->value,
            $timestamp
        );

        // Act & Assert
        $this->expectException(\Exception::class);
        $this->expectExceptionMessage('404. Message not found');
        
        $job->handle();
    }
}