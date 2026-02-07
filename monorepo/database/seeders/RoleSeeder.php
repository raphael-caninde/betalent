<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RoleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $adminUser = User::where('email', 'admin@admin.com')->first();
        $sudoRole = Role::firstOrCreate(['name' => 'Super Admin']);

        if ($adminUser) {
            if (!$adminUser->hasRole($sudoRole)) {
                $adminUser->assignRole($sudoRole);
            }
        }

        $permissionsToCreate = ['create Property', 'create Client'];
        foreach ($permissionsToCreate as $permission) {
            Permission::firstOrCreate(['name' => $permission]);
        }

        $realStateRole = Role::firstOrCreate(['name' => 'Real Estate'], );
        $realStateRole->syncPermissions(['create Property', 'create Client']);

        $realStateUser = User::where('email', 'user@realstate.com')->first();
        if ($realStateUser && !$realStateUser->hasRole($realStateRole)) {
            $realStateUser->assignRole($realStateRole);
        }

        // criar roler de tipos de pessoas 

        Role::firstOrCreate(['name' => 'Client']);
        Role::firstOrCreate(['name' => 'Seller']);
        Role::firstOrCreate(['name' => 'Spouse']);
        Role::firstOrCreate(['name' => 'Responsible']);
        Role::firstOrCreate(['name' => 'Captur']);
    }
}
