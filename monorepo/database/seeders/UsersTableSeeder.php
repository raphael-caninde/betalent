<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
use App\Models\User;

class UsersTableSeeder extends Seeder
{
    /**
     * Auto generated seed file.
     *
     * @return void
     */
    public function run()
    {
        if (User::count() == 0) {
            User::create([
                'name'           => 'Admin',
                'email'          => 'admin@admin.com',
                'password'       => bcrypt('123123'),
                'remember_token' => Str::random(60),
                'email_verified_at' => now(),
            ]);
        }

        $realStateUser = User::firstOrCreate(
            ['email' => 'user@realstate.com'],
            [
                'name' => 'User Real State',
                'password' => bcrypt('321321'),
                'remember_token' => Str::random(60),
                'email_verified_at' => now(),
            ]
        );
    }
}
