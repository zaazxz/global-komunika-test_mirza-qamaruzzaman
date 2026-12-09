<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            [
                'name' => 'Kaos Katun Sora',
                'category' => 'Fashion',
                'price' => 125000,
                'stock' => 5,
                'short_description' => 'Katun lembut untuk setiap hari.',
                'description' => 'Kaos katun yang ringan dan lembut. Potongan santai untuk dipakai setiap hari, dari rumah hingga akhir pekan.',
                'image_path' => null,
            ],
            [
                'name' => 'Headphone Nadi',
                'category' => 'Elektronik',
                'price' => 125000,
                'stock' => 3,
                'short_description' => 'Suara jernih dan nyaman dipakai lama.',
                'description' => 'Headphone nyaman untuk kerja, belajar, dan santai.',
                'image_path' => null,
            ],
            [
                'name' => 'Kopi Susu Gula Aren',
                'category' => 'Makanan',
                'price' => 125000,
                'stock' => 12,
                'short_description' => 'Perpaduan kopi pilihan dan gula aren asli.',
                'description' => 'Kopi susu dingin dengan gula aren asli.',
                'image_path' => null,
            ],
            [
                'name' => 'Tote Kanvas Reka',
                'category' => 'Aksesoris',
                'price' => 125000,
                'stock' => 0,
                'short_description' => 'Tas kanvas fungsional untuk aktivitas harian.',
                'description' => 'Tote bag kanvas tebal untuk aktivitas harian.',
                'image_path' => null,
            ],
        ];

        foreach ($items as $item) {
            Product::updateOrCreate(['name' => $item['name']], $item);
        }
    }
}