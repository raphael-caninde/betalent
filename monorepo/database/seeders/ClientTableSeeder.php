<?php

namespace Database\Seeders;

use App\Models\Client;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ClientTableSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        if (Client::count() == 0) {
            Client::create([
                'name'           => 'Client',
                'email'          => 'client@client.com',
                'password'       => bcrypt('123123'),
                'phone'          => 53984484848,
                'remember_token' => Str::random(60),
            ]);
        }
    }
}
