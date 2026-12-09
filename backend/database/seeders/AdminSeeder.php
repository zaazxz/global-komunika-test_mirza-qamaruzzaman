<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@minishop.id'],
            [
                'name' => 'Admin Minishop',
                'password' => 'password123',
            ]
        );
    }
}