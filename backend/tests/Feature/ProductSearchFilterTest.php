<?php

namespace Tests\Feature;

use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductSearchFilterTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Product::factory()->create(['name' => 'Laptop Gaming', 'category' => 'Elektronik']);
        Product::factory()->create(['name' => 'Mouse Wireless', 'category' => 'Elektronik']);
        Product::factory()->create(['name' => 'Kaos Polos', 'category' => 'Fashion']);
        Product::factory()->create(['name' => 'Diskon 100% Spesial', 'category' => 'Makanan']);
    }

    public function test_search_by_name_is_case_insensitive(): void
    {
        $this->getJson('/api/products?search=laptop')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Laptop Gaming');

        $this->getJson('/api/products?search=MOUSE')
            ->assertJsonCount(1, 'data');
    }

    public function test_search_partial_match(): void
    {
        $this->getJson('/api/products?search=wire')->assertJsonCount(1, 'data');
    }

    public function test_search_treats_wildcards_literally(): void
    {
        $this->getJson('/api/products?search=' . urlencode('%'))
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Diskon 100% Spesial');

        $this->getJson('/api/products?search=' . urlencode('_'))->assertJsonCount(0, 'data');
    }

    public function test_filter_by_category(): void
    {
        $this->getJson('/api/products?category=Elektronik')->assertJsonCount(2, 'data');
        $this->getJson('/api/products?category=Fashion')->assertJsonCount(1, 'data');
    }

    public function test_search_and_category_combined(): void
    {
        $this->getJson('/api/products?search=laptop&category=Elektronik')->assertJsonCount(1, 'data');
        $this->getJson('/api/products?search=laptop&category=Fashion')->assertJsonCount(0, 'data');
    }

    public function test_no_match_returns_empty_list(): void
    {
        $this->getJson('/api/products?search=tidakada')
            ->assertOk()
            ->assertJsonCount(0, 'data')
            ->assertJsonPath('meta.total', 0);
    }

    public function test_categories_endpoint_returns_distinct_sorted_list(): void
    {
        $this->getJson('/api/categories')
            ->assertOk()
            ->assertExactJson(['data' => ['Elektronik', 'Fashion', 'Makanan']]);
    }
}