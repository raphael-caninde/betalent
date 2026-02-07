<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class () extends Migration {
    public function up(): void
    {
        Schema::create('payment_proofs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('patient_id')->constrained()->onDelete('cascade');
            $table->string('document_url')->nullable();
            $table->string('message_id')->nullable();
            $table->string('amount')->nullable();
            $table->string('date')->nullable();
            $table->string('payer')->nullable();
            $table->string('status')->default('pending'); // pending, verified, rejected
            $table->json('pending_payments')->nullable(); // IDs dos pagamentos pendentes
            $table->foreignId('finance_id')->nullable()->constrained()->onDelete('set null'); // Pagamento associado após verificação
            $table->text('notes')->nullable(); // Notas do profissional
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payment_proofs');
    }
};
