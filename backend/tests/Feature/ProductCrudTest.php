<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductCrudTest extends TestCase
{
    use RefreshDatabase;

    private function payload(array $override = []): array
    {
        return array_merge([
            'name'        => 'Keyboard Mekanik',
            'description' => 'Switch biru',
            'price'       => 450000,
            'image'       => 'https://example.com/kb.jpg',
            'category'    => 'Elektronik',
            'stock'       => 10,
        ], $override);
    }

    public function test_index_returns_paginated_data(): void
    {
        Product::factory()->count(15)->create();

        $this->getJson('/api/products')
            ->assertOk()
            ->assertJsonCount(12, 'data')
            ->assertJsonPath('meta.total', 15)
            ->assertJsonPath('meta.per_page', 12);

        $this->getJson('/api/products?per_page=5&page=2')
            ->assertOk()
            ->assertJsonCount(5, 'data')
            ->assertJsonPath('meta.current_page', 2);
    }

    public function test_show_returns_product(): void
    {
        $product = Product::factory()->create(['name' => 'Meja Kerja']);

        $this->getJson("/api/products/{$product->id}")
            ->assertOk()
            ->assertJsonPath('data.id', $product->id)
            ->assertJsonPath('data.name', 'Meja Kerja');
    }

    public function test_show_returns_404_json_for_missing_product(): void
    {
        $this->getJson('/api/products/999999')
            ->assertNotFound()
            ->assertJsonStructure(['message']);
    }

    public function test_404_is_json_even_without_accept_header(): void
    {
        $this->get('/api/products/999999')
            ->assertNotFound()
            ->assertJsonStructure(['message']);
    }

    public function test_store_creates_product(): void
    {
        $this->postJson('/api/products', $this->payload())
            ->assertCreated()
            ->assertJsonPath('data.name', 'Keyboard Mekanik')
            ->assertJsonPath('data.price', 450000)
            ->assertJsonPath('data.stock', 10);

        $this->assertDatabaseHas('products', ['name' => 'Keyboard Mekanik', 'stock' => 10]);
    }

    public function test_store_allows_nullable_description_and_image(): void
    {
        $this->postJson('/api/products', $this->payload(['description' => null, 'image' => null]))
            ->assertCreated();
    }

    public function test_store_validation_errors(): void
    {
        $this->postJson('/api/products', [])
            ->assertStatus(422)
            ->assertJsonStructure(['message', 'errors' => ['name', 'price', 'category', 'stock']]);

        $this->postJson('/api/products', $this->payload(['price' => -1, 'stock' => -5, 'image' => 'bukan-url']))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['price', 'stock', 'image']);

        $this->postJson('/api/products', $this->payload(['stock' => 1.5]))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['stock']);
    }

    public function test_update_modifies_product(): void
    {
        $product = Product::factory()->create();

        $this->putJson("/api/products/{$product->id}", $this->payload(['name' => 'Nama Baru', 'stock' => 3]))
            ->assertOk()
            ->assertJsonPath('data.name', 'Nama Baru')
            ->assertJsonPath('data.stock', 3);

        $this->assertDatabaseHas('products', ['id' => $product->id, 'name' => 'Nama Baru']);
    }

    public function test_update_returns_404_and_422(): void
    {
        $this->putJson('/api/products/999999', $this->payload())->assertNotFound();

        $product = Product::factory()->create();
        $this->putJson("/api/products/{$product->id}", $this->payload(['name' => '']))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['name']);
    }

    public function test_destroy_deletes_product(): void
    {
        $product = Product::factory()->create();

        $this->deleteJson("/api/products/{$product->id}")->assertNoContent();
        $this->assertDatabaseMissing('products', ['id' => $product->id]);
    }

    public function test_destroy_returns_404_for_missing_product(): void
    {
        $this->deleteJson('/api/products/999999')->assertNotFound();
    }

    public function test_destroy_product_with_orders_keeps_order_history(): void
    {
        $product = Product::factory()->create(['name' => 'Barang Laris', 'price' => 10000, 'stock' => 5]);

        $orderId = $this->postJson('/api/orders', [
            'items' => [['product_id' => $product->id, 'quantity' => 2]],
        ])->assertCreated()->json('data.id');

        $this->deleteJson("/api/products/{$product->id}")->assertNoContent();

        $item = OrderItem::where('order_id', $orderId)->first();
        $this->assertNull($item->product_id);
        $this->assertSame('Barang Laris', $item->product_name);
        $this->assertSame(1, Order::count());

        $this->getJson("/api/orders/{$orderId}")
            ->assertOk()
            ->assertJsonPath('data.items.0.product_name', 'Barang Laris')
            ->assertJsonPath('data.items.0.product_id', null);
    }
}