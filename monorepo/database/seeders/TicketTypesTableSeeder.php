<?php

namespace Database\Seeders;

use App\Models\TicketType;
use Illuminate\Database\Seeder;

class TicketTypesTableSeeder extends Seeder
{
    /**
     * Auto generated seed file.
     *
     * @return void
     */
    public function run()
    {
        if (TicketType::count() == 0) {
            TicketType::create([
                'description'    => 'Bolão',
                'slug'           => 'bolao',
            ]);
            TicketType::create([
                'description'    => 'Parcela',
                'slug'           => 'parcela',
            ]);
            TicketType::create([
                'description'    => 'Ato',
                'slug'           => 'ato',
            ]);
        }
    }
}
