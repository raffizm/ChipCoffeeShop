<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // Akun Admin
        User::updateOrCreate(
            ['email' => 'admin@coffeeshop.com'],
            [
                'name' => 'Coffee Shop Admin',
                'password' => Hash::make('admin'),
                'role' => 'admin',
            ]
        );

        // Akun Customer
        User::updateOrCreate(
            ['email' => 'customer@coffeeshop.com'],
            [
                'name' => 'Coffee Shop Customer',
                'password' => Hash::make('customer'),
                'role' => 'customer',
            ]
        );
    }
}