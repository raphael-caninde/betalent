<?php

namespace Tests\Unit\Jobs\Features\Whatsapp;

use App\Enums\Features\Whatsapp\WhatsappMessageStatusEnum;
use App\Jobs\Features\Whatsapp\UpdateWhatsappMessageStatusJob;
use App\Models\Tools\Notifications\WhatsappNotificationMessage;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Log;
use Tests\TestCase;

class UpdateWhatsappMessageStatusJobTest extends TestCase
{
    use RefreshDatabase;

    public function test_updates_message_status_successfully(): void
    {
        // Arrange
        $message = WhatsappNotificationMessage::factory()->create([
            'wa_message_id' => 'test_message_id',
            'status' => WhatsappMessageStatusEnum::PENDING->value,
        ]);

        $timestamp = now()->timestamp;
        
        // Act
        $job = new UpdateWhatsappMessageStatusJob(
            'test_message_id',
            'recipient_123',
            WhatsappMessageStatusEnum::SENT->value,
            $timestamp
        );
        
        $job->handle();

        // Assert
        $message->refresh();
        $this->assertEquals(WhatsappMessageStatusEnum::SENT->value, $message->status);
        $this->assertNotNull($message->sent_at);
    }

    public function test_releases_job_when_message_not_found(): void
    {
        // Arrange
        Log::shouldReceive('channel')->with('whatsapp_webhook')->andReturnSelf();
        Log::shouldReceive('warning')->once();

        $timestamp = now()->timestamp;
        
        // Act
        $job = new UpdateWhatsappMessageStatusJob(
            'non_existent_message_id',
            'recipient_123',
            WhatsappMessageStatusEnum::SENT->value,
            $timestamp
        );

        // Mock the release method
        $job = $this->getMockBuilder(UpdateWhatsappMessageStatusJob::class)
            ->setConstructorArgs([
                'non_existent_message_id',
                'recipient_123', 
                WhatsappMessageStatusEnum::SENT->value,
                $timestamp
            ])
            ->onlyMethods(['release'])
            ->getMock();

        $job->expects($this->once())->method('release')->with(30);

        // Act
        $job->handle();
    }
}