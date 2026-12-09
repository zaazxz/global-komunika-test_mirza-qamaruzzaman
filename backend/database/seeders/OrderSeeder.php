<?php

namespace Database\Seeders;

use App\Models\Order;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

class OrderSeeder extends Seeder
{
    public function run(): void
    {
        $kaos = Product::where('name', 'Kaos Katun Sora')->first();
        $headphone = Product::where('name', 'Headphone Nadi')->first();

        $orders = [
            [
                'order_code' => '#MS-20260816-001',
                'customer_name' => 'Nadia Putri',
                'customer_phone' => '081234567890',
                'customer_address' => 'Jl. Melati No. 12, Bandung 40123',
                'total' => 125000,
                'status' => 'Dikonfirmasi',
                'created_at' => Carbon::create(2026, 8, 16, 10, 15, 0),
                'items' => [
                    [
                        'product_id' => $kaos?->id,
                        'product_name' => 'Kaos Katun Sora',
                        'category' => 'Fashion',
                        'price' => 125000,
                        'quantity' => 1,
                        'image_url' => null,
                    ],
                ],
            ],
            [
                'order_code' => '#MS-20260815-003',
                'customer_name' => 'Rizky Pratama',
                'customer_phone' => '081398765432',
                'customer_address' => 'Jl. Merdeka No. 45, Bandung 40115',
                'total' => 250000,
                'status' => 'Diproses',
                'created_at' => Carbon::create(2026, 8, 15, 15, 20, 0),
                'items' => [
                    [
                        'product_id' => $headphone?->id,
                        'product_name' => 'Headphone Nadi',
                        'category' => 'Elektronik',
                        'price' => 125000,
                        'quantity' => 2,
                        'image_url' => null,
                    ],
                ],
            ],
            [
                'order_code' => '#MS-20260815-002',
                'customer_name' => 'Dewi Lestari',
                'customer_phone' => '085611223344',
                'customer_address' => 'Jl. Riau No. 88, Bandung 40114',
                'total' => 125000,
                'status' => 'Dikirim',
                'created_at' => Carbon::create(2026, 8, 15, 11, 5, 0),
                'items' => [
                    [
                        'product_id' => $kaos?->id,
                        'product_name' => 'Kaos Katun Sora',
                        'category' => 'Fashion',
                        'price' => 125000,
                        'quantity' => 1,
                        'image_url' => null,
                    ],
                ],
            ],
            [
                'order_code' => '#MS-20260814-001',
                'customer_name' => 'Arif Hidayat',
                'customer_phone' => '087788990011',
                'customer_address' => 'Jl. Dago No. 21, Bandung 40135',
                'total' => 125000,
                'status' => 'Dibatalkan',
                'created_at' => Carbon::create(2026, 8, 14, 14, 40, 0),
                'items' => [
                    [
                        'product_id' => $kaos?->id,
                        'product_name' => 'Kaos Katun Sora',
                        'category' => 'Fashion',
                        'price' => 125000,
                        'quantity' => 1,
                        'image_url' => null,
                    ],
                ],
            ],
        ];

        foreach ($orders as $orderData) {
            $items = $orderData['items'];
            unset($orderData['items']);

            $order = Order::updateOrCreate(
                ['order_code' => $orderData['order_code']],
                [
                    ...$orderData,
                    'updated_at' => $orderData['created_at'],
                ]
            );

            $order->items()->delete();
            $order->items()->createMany($items);
        }
    }
}