<?php

use App\Enums\Patients\PatientContactTypeEnum;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class () extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('contacts', function (Blueprint $table) {
            $table->id(); // Chave primária (BIGINT UNSIGNED, 8 bytes)
            $table->string('name', 100); // Nome do contato (VARCHAR, 100 caracteres)
            $table->string('type', 20)
                ->index()
                ->default(PatientContactTypeEnum::RESPONSIBLE->value);
            $table->boolean('billing_receiver')->default(false); // Responsável pelas cobranças? (BOOLEAN, 1 byte)
            $table->string('phone', 20); // Número de telefone (VARCHAR, 20 caracteres)
            $table->foreignId('patient_id')
                ->index()
                ->constrained()
                ->onDelete('cascade'); // Chave estrangeira (BIGINT UNSIGNED, 8 bytes)
            $table->timestamps(); // created_at e updated_at (TIMESTAMP, 4 bytes cada)
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('contacts');
    }
};
