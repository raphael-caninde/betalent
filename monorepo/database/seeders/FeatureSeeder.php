<?php

namespace Database\Seeders;

use App\Models\Feature;
use Illuminate\Database\Seeder;

class FeatureSeeder extends Seeder
{
    public const ENTERPRISE_TYPE = 'ENTERPRISE';

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        if (Feature::whereNotNull('description')->count() == 0) {
            $features = [
                "Piscina", "Piscina Aquecida", "Piscina Infantil", "Piscina com borda infinita", "Deck molhado",
                "Acqua Play", "Área de convivência", "Horta coletiva", "Jardim", "Rooftop", "Terraço",
                "Churrasqueira", "Quiosque", "Bar", "Espaço Gourmet", "Churrasqueira", "GastroLounge",
                "Quadra Poliesportiva", "Quadra de Beach Tennis", "Quadra de Padel", "Pista de Skate",
                "Pista de Caminhada", "Sala de Jogos", "GamePub", "Sala de Cinema", "Academia", "Academia Externo",
                "Espaço Fitness", "CarWash", "TeensPlace", "KidsRoom", "KidsPlace", "Playground", "Brinquedoteca",
                "PetsPlace", "PetAgility", "Gás Central", "Elevador", "Segurança", "Portaria 24H", "Lounge", "Hall",
                "Pub", "Solarium", "Lavanderia", "Sala de reuniões", "Coworking",
            ];

            foreach ($features as $feature) {
                Feature::create([
                    'description' => $feature,
                ]);
            }
        }
    }
}
