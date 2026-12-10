<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\Product;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function () {

            // Hapus seluruh produk lama.
            // Riwayat order_items tetap dipertahankan.
            Product::query()->delete();

            $products = [
                [
                    'name' => 'Espresso',
                    'description' => 'Kopi espresso dengan cita rasa kuat dan aroma khas biji kopi pilihan.',
                    'price' => 18000,
                    'image' => 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=800&q=80',
                    'category' => 'Coffee',
                    'stock' => 50,
                ],
                [
                    'name' => 'Americano',
                    'description' => 'Espresso yang dipadukan dengan air panas, menghasilkan kopi ringan dan menyegarkan.',
                    'price' => 22000,
                    'image' => 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600',
                    'category' => 'Coffee',
                    'stock' => 45,
                ],
                [
                    'name' => 'Cafe Latte',
                    'description' => 'Perpaduan espresso dan steamed milk dengan tekstur lembut.',
                    'price' => 28000,
                    'image' => 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600',
                    'category' => 'Coffee',
                    'stock' => 40,
                ],
                [
                    'name' => 'Cappuccino',
                    'description' => 'Espresso dengan steamed milk dan foam susu yang lembut.',
                    'price' => 28000,
                    'image' => 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=600',
                    'category' => 'Coffee',
                    'stock' => 35,
                ],
                [
                    'name' => 'Caramel Macchiato',
                    'description' => 'Espresso, susu, dan sirup caramel dengan rasa manis yang seimbang.',
                    'price' => 32000,
                    'image' => 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600',
                    'category' => 'Coffee',
                    'stock' => 30,
                ],
                [
                    'name' => 'Mocha',
                    'description' => 'Kombinasi espresso, cokelat, dan susu yang menghasilkan rasa creamy.',
                    'price' => 30000,
                    'image' => 'https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?w=600',
                    'category' => 'Coffee',
                    'stock' => 35,
                ],
                [
                    'name' => 'Matcha Latte',
                    'description' => 'Matcha pilihan yang dipadukan dengan susu segar.',
                    'price' => 30000,
                    'image' => 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=600',
                    'category' => 'Non-Coffee',
                    'stock' => 40,
                ],
                [
                    'name' => 'Chocolate Latte',
                    'description' => 'Minuman cokelat dengan susu segar dan tekstur creamy.',
                    'price' => 28000,
                    'image' => 'https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?w=800&q=80',
                    'category' => 'Non-Coffee',
                    'stock' => 40,
                ],
                [
                    'name' => 'Red Velvet Latte',
                    'description' => 'Minuman red velvet dengan perpaduan susu yang lembut.',
                    'price' => 29000,
                    'image' => 'https://images.unsplash.com/photo-1541167760496-1628856ab772?w=600',
                    'category' => 'Non-Coffee',
                    'stock' => 30,
                ],
                [
                    'name' => 'Lemon Tea',
                    'description' => 'Teh segar dengan perpaduan rasa lemon yang menyegarkan.',
                    'price' => 20000,
                    'image' => 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600',
                    'category' => 'Tea',
                    'stock' => 45,
                ],
                [
                    'name' => 'Butter Croissant',
                    'description' => 'Pastry berlapis dengan tekstur renyah di luar dan lembut di dalam.',
                    'price' => 22000,
                    'image' => 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600',
                    'category' => 'Food',
                    'stock' => 25,
                ],
                [
                    'name' => 'Chocolate Donut',
                    'description' => 'Donat lembut dengan topping cokelat yang lezat.',
                    'price' => 15000,
                    'image' => 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=600',
                    'category' => 'Food',
                    'stock' => 30,
                ],
            ];

            foreach ($products as $product) {
                Product::create($product);
            }
        });
    }
}