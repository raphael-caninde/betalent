<?php

namespace Database\Seeders;

use App\Models\Company;
use Illuminate\Database\Seeder;

class CompanyTableSeeder extends Seeder
{
    /**
     * Auto generated seed file.
     *
     * @return void
     */
    public function run()
    {
        if (Company::count() == 0) {
            Company::create([
                'social_reason' => 'Captur LTDA',
                'fantasy_name' => 'Captur',
                'cnpj' => '12.345.678/9909-99',
                'phone' => '(53) 99999-6666',
                'company_type' => 'ltda',
                'address_id' => 1,
                'email' =>'company@company.com',
                'creci' => '101010',
                'responsible_id' => 1
            ]);
        }
    }
}
