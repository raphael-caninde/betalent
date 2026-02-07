<?php

namespace Database\Seeders;

use App\Enums\CompositionTypeEnum;
use App\Models\Composition;
use Illuminate\Database\Seeder;

class TrilhaIntoCompositionSeeder extends Seeder
{
    /**
     * Auto generated seed file.
     *
     * @return void
     */
    public function run()
    {
        $cnpj = config('trail.trail_data.cnpj');
        $trilha = Composition::where('cpf', $cnpj)->first();

        if (! $trilha) {
            Composition::create([
                'name' => "TRILHA NEGOCIOS IMOBILIARIOS LTDA",
                'cpf' => $cnpj,
                'email' => "contato@trilha.online",
                'phone' => "5399212815",
                'type' => CompositionTypeEnum::INTERNAL,
                'transfer_data' => '{}'
            ]);
        }
    }
}
