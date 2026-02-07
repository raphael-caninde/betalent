<?php

namespace App\Console\Commands;

use App\Enums\CompositionTypeEnum;
use App\Models\Composition;
use App\Services\Asaas\AsaasServiceContract;
use Exception;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class CreateTrailComposition extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:create-trail-composition --trailId={trailId} --monthlyValue={monthlyValue}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Create composition and link to a trail';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $trailId = $this->argument('trailId');
        $monthlyValue = $this->argument('monthlyValue');

        $type = $this->choice(
            'QUal o tipo do terceiro??',
            [
                CompositionTypeEnum::INTERNAL->value,
                CompositionTypeEnum::SELLER->value,
                CompositionTypeEnum::REAL_STATE_BROKER->value,
                CompositionTypeEnum::REAL_STATE_OFFICE->value,
                CompositionTypeEnum::OTHER->value
            ]
        );

        if ($type !== "internal") {
            $name = $this->ask('Qual o nome do Terceiro?');
            $cpf = $this->ask('Qual o cpf/cnpj do Terceiro?');
            $email = $this->ask('Qual o email do Terceiro?');
            $phone = $this->ask('Qual o telefone do Terceiro?');
            $cleanCPF = str_replace(['.', ',', '/', '-'], '', $cpf);
            $composition = Composition::where('cpf', $cpf)->orWhere('cpf', $cleanCPF)->first();

            if ($composition) {
                $this->error("Este terceiro já existe!");
                return;
            }
        }

        $internalExit = false;
        if ($type === 'internal') {
            try {
                $internalExit = DB::transaction(function () use ($internalExit, $trailId, $monthlyValue) {
                    $internalComposition = Composition::where('cpf', config('trail.trail_data.cnpj'))->first();

                    if (! $internalComposition) {
                        throw new Exception("INTERNAL NOT FOUND");
                    }

                    $internalComposition->compositionTrails()->create([
                        'trail_id' => $trailId,
                        'monthly_value' => $monthlyValue
                    ]);

                    return true;
                });
            } catch (Exception $exception) {
                $this->error($exception->getMessage());
            }
        }

        if ($internalExit) {
            exit();
        }

        try {
            DB::transaction(function () use ($name, $cpf, $cleanCPF, $email, $phone, $type, $trailId, $monthlyValue) {
                $pixKey = $this->ask("Qual a chave pix?");
                $pixType = $this->choice(
                    'QUal o tipo da chave pix?',
                    [
                        'CPF', 'CNPJ', 'EMAIL', 'PHONE', 'EVP'
                    ]
                );

                $composition = Composition::create([
                    'name' => $name,
                    'cpf' => $cpf,
                    'email' => $email,
                    'phone' => $phone,
                    'type' => $type,
                    'transfer_type' => 'PIX',
                    'transfer_data' => json_encode(['pix_key_type' => $pixType, 'pix_key' => $pixKey]),
                ]);

                $asaasData = [
                    'client_id' => $composition->id,
                    'name' => $name,
                    'email' => $email,
                    'phone' => $phone,
                    'cpf' => preg_replace('/[^\dxX]/', '', $cpf),
                ];

                $asaasResponse = app()->make(AsaasServiceContract::class)->getCustomerAsaas($asaasData);

                $composition->wallet()->create([
                    'gateway' => 'asaas',
                    'gateway_id' => $asaasResponse['id'],
                    'cpf' => $cpf,
                    'phone' => $phone,
                    'birthdate' => null
                ]);

                $composition->compositionTrails()->create([
                    'trail_id' => $trailId,
                    'monthly_value' => $monthlyValue
                ]);
            });
        } catch (Exception $exception) {
            $this->error($exception->getMessage());
        }
    }
}
