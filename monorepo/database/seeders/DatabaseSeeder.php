<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     *
     * @return void
     */
    public function run()
    {
        $this->call(UsersTableSeeder::class);
        $this->call(CitiesTableSeeder::class);
        $this->call(AddressTableSeeder::class);
        $this->call(TicketTypesTableSeeder::class);
        $this->call(PersonSeeder::class);
        $this->call(CompanyTableSeeder::class);
        $this->call(ClientTableSeeder::class);
        $this->call(EnterpriseTableSeeder::class);
        $this->call(PropertyTableSeeder::class);
        $this->call(TrilhaIntoCompositionSeeder::class);
        $this->call(RoleSeeder::class);
        $this->call(    FeatureSeeder::class);
    }
}
