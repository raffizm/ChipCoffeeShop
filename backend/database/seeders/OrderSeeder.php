<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class OrderSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function () {

            $customerId = DB::table('users')
                ->where('email', 'customer@coffeeshop.com')
                ->value('id');

            if (!$customerId) {
                throw new \RuntimeException(
                    'Akun Customer belum tersedia. Jalankan UserSeeder terlebih dahulu.'
                );
            }

            $orders = [
                [
                    'order_number' => 'CS-SEED-001',
                    'user_id' => $customerId,
                    'customer_name' => 'Coffee Shop Customer',
                    'customer_email' => 'customer@coffeeshop.com',
                    'customer_phone' => '081234567890',
                    'shipping_address' => 'Jl. Merdeka No. 10, Bandung',
                    'days_ago' => 9,
                    'items' => [
                        ['name' => 'Cafe Latte', 'quantity' => 2],
                        ['name' => 'Butter Croissant', 'quantity' => 1],
                    ],
                ],
                [
                    'order_number' => 'CS-SEED-002',
                    'user_id' => $customerId,
                    'customer_name' => 'Coffee Shop Customer',
                    'customer_email' => 'customer@coffeeshop.com',
                    'customer_phone' => '081234567890',
                    'shipping_address' => 'Jl. Merdeka No. 10, Bandung',
                    'days_ago' => 8,
                    'items' => [
                        ['name' => 'Matcha Latte', 'quantity' => 1],
                        ['name' => 'Chocolate Donut', 'quantity' => 2],
                    ],
                ],
                [
                    'order_number' => 'CS-SEED-003',
                    'user_id' => null,
                    'customer_name' => 'Guest Customer',
                    'customer_email' => 'guest@example.com',
                    'customer_phone' => '081298765432',
                    'shipping_address' => 'Jl. Contoh No. 15, Bandung',
                    'days_ago' => 7,
                    'items' => [
                        ['name' => 'Espresso', 'quantity' => 2],
                        ['name' => 'Lemon Tea', 'quantity' => 1],
                    ],
                ],
                [
                    'order_number' => 'CS-SEED-004',
                    'user_id' => $customerId,
                    'customer_name' => 'Coffee Shop Customer',
                    'customer_email' => 'customer@coffeeshop.com',
                    'customer_phone' => '081234567890',
                    'shipping_address' => 'Jl. Merdeka No. 10, Bandung',
                    'days_ago' => 6,
                    'items' => [
                        ['name' => 'Americano', 'quantity' => 2],
                        ['name' => 'Chocolate Donut', 'quantity' => 1],
                    ],
                ],
                [
                    'order_number' => 'CS-SEED-005',
                    'user_id' => null,
                    'customer_name' => 'Andi Pratama',
                    'customer_email' => 'andi@example.com',
                    'customer_phone' => '081234567891',
                    'shipping_address' => 'Jl. Dago No. 25, Bandung',
                    'days_ago' => 5,
                    'items' => [
                        ['name' => 'Caramel Macchiato', 'quantity' => 1],
                        ['name' => 'Butter Croissant', 'quantity' => 2],
                    ],
                ],
                [
                    'order_number' => 'CS-SEED-006',
                    'user_id' => $customerId,
                    'customer_name' => 'Coffee Shop Customer',
                    'customer_email' => 'customer@coffeeshop.com',
                    'customer_phone' => '081234567890',
                    'shipping_address' => 'Jl. Merdeka No. 10, Bandung',
                    'days_ago' => 4,
                    'items' => [
                        ['name' => 'Mocha', 'quantity' => 2],
                        ['name' => 'Lemon Tea', 'quantity' => 1],
                    ],
                ],
                [
                    'order_number' => 'CS-SEED-007',
                    'user_id' => null,
                    'customer_name' => 'Siti Amelia',
                    'customer_email' => 'siti@example.com',
                    'customer_phone' => '081234567892',
                    'shipping_address' => 'Jl. Buah Batu No. 30, Bandung',
                    'days_ago' => 3,
                    'items' => [
                        ['name' => 'Cappuccino', 'quantity' => 1],
                        ['name' => 'Red Velvet Latte', 'quantity' => 1],
                        ['name' => 'Chocolate Donut', 'quantity' => 2],
                    ],
                ],
                [
                    'order_number' => 'CS-SEED-008',
                    'user_id' => $customerId,
                    'customer_name' => 'Coffee Shop Customer',
                    'customer_email' => 'customer@coffeeshop.com',
                    'customer_phone' => '081234567890',
                    'shipping_address' => 'Jl. Merdeka No. 10, Bandung',
                    'days_ago' => 2,
                    'items' => [
                        ['name' => 'Chocolate Latte', 'quantity' => 2],
                        ['name' => 'Butter Croissant', 'quantity' => 1],
                    ],
                ],
                [
                    'order_number' => 'CS-SEED-009',
                    'user_id' => null,
                    'customer_name' => 'Budi Santoso',
                    'customer_email' => 'budi@example.com',
                    'customer_phone' => '081234567893',
                    'shipping_address' => 'Jl. Setiabudi No. 45, Bandung',
                    'days_ago' => 1,
                    'items' => [
                        ['name' => 'Espresso', 'quantity' => 1],
                        ['name' => 'Cafe Latte', 'quantity' => 1],
                        ['name' => 'Chocolate Donut', 'quantity' => 1],
                    ],
                ],
                [
                    'order_number' => 'CS-SEED-010',
                    'user_id' => $customerId,
                    'customer_name' => 'Coffee Shop Customer',
                    'customer_email' => 'customer@coffeeshop.com',
                    'customer_phone' => '081234567890',
                    'shipping_address' => 'Jl. Merdeka No. 10, Bandung',
                    'days_ago' => 0,
                    'items' => [
                        ['name' => 'Matcha Latte', 'quantity' => 2],
                        ['name' => 'Lemon Tea', 'quantity' => 1],
                        ['name' => 'Butter Croissant', 'quantity' => 1],
                    ],
                ],
            ];

            foreach ($orders as $orderData) {

                $orderDate = now()->subDays($orderData['days_ago']);

                $total = 0;
                $orderItems = [];

                foreach ($orderData['items'] as $item) {

                    $product = DB::table('products')
                        ->where('name', $item['name'])
                        ->first();

                    if (!$product) {
                        throw new \RuntimeException(
                            'Produk tidak ditemukan: ' . $item['name']
                        );
                    }

                    $subtotal = (float) $product->price
                        * $item['quantity'];

                    $total += $subtotal;

                    $orderItems[] = [
                        'product_id' => $product->id,
                        'product_name' => $product->name,
                        'price' => $product->price,
                        'quantity' => $item['quantity'],
                        'subtotal' => $subtotal,
                        'created_at' => $orderDate,
                        'updated_at' => $orderDate,
                    ];
                }

                DB::table('orders')->updateOrInsert(
                    ['order_number' => $orderData['order_number']],
                    [
                        'user_id' => $orderData['user_id'],
                        'customer_name' => $orderData['customer_name'],
                        'customer_email' => $orderData['customer_email'],
                        'customer_phone' => $orderData['customer_phone'],
                        'shipping_address' => $orderData['shipping_address'],
                        'total' => $total,
                        'created_at' => $orderDate,
                        'updated_at' => $orderDate,
                    ]
                );

                $orderId = DB::table('orders')
                    ->where('order_number', $orderData['order_number'])
                    ->value('id');

                DB::table('order_items')
                    ->where('order_id', $orderId)
                    ->delete();

                foreach ($orderItems as &$orderItem) {
                    $orderItem['order_id'] = $orderId;
                }
                unset($orderItem);

                DB::table('order_items')->insert($orderItems);
            }
        });
    }
}