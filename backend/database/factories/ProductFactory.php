<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Product>
 */
class ProductFactory extends Factory
{
    public function definition(): array
    {
        $categories = ['Elektronik', 'Fashion', 'Makanan', 'Buku', 'Olahraga'];

        return [
            'name' => fake()->words(3, true),
            'description' => fake()->sentence(12),
            'price' => fake()->numberBetween(10, 500) * 1000,
            'image' => 'https://picsum.photos/seed/' . fake()->unique()->numberBetween(1, 10000) . '/400/300',
            'category' => fake()->randomElement($categories),
            'stock' => fake()->boolean(10) ? 0 : fake()->numberBetween(1, 100),
        ];
    }
}