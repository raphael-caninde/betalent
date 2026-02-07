<?php

use App\Enums\Tools\Notifications\ToolNotificationStatusEnum;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class () extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('packages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('patient_id')->constrained()->onDelete('cascade');
            $table->decimal('total_price', 8, 2)->default(0);
            $table->string('description')->nullable();
            $table->boolean('paid')->default(false);
            $table->dateTime('paid_at')->nullable();
            $table->dateTime('notify_payment_at')->nullable()->index();
            $table->string('notified')->default(ToolNotificationStatusEnum::PENDING->value);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('packages');
    }
};
