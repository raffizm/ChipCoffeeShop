<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class CheckoutTest extends TestCase
{
    use RefreshDatabase;

    public function test_successful_checkout_creates_order_items_and_reduces_stock(): void
    {
        $a = Product::factory()->create(['name' => 'Produk A', 'price' => 10000, 'stock' => 10]);
        $b = Product::factory()->create(['name' => 'Produk B', 'price' => 2500.50, 'stock' => 5]);

        $response = $this->postJson('/api/orders', [
            'items' => [
                ['product_id' => $a->id, 'quantity' => 3],
                ['product_id' => $b->id, 'quantity' => 2],
            ],
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.status', 'completed')
            ->assertJsonPath('data.total', 35001)
            ->assertJsonCount(2, 'data.items');

        $this->assertStringStartsWith('ORD-', $response->json('data.order_number'));
        $this->assertSame(7, $a->fresh()->stock);
        $this->assertSame(3, $b->fresh()->stock);
        $this->assertDatabaseCount('orders', 1);
        $this->assertDatabaseCount('order_items', 2);
    }

    public function test_server_ignores_client_prices_and_uses_database_price(): void
    {
        $p = Product::factory()->create(['price' => 50000, 'stock' => 5]);

        $this->postJson('/api/orders', [
            'items' => [['product_id' => $p->id, 'quantity' => 2, 'price' => 1, 'total' => 1]],
        ])->assertCreated()->assertJsonPath('data.total', 100000);
    }

    public function test_order_item_is_a_snapshot_of_name_and_price(): void
    {
        $p = Product::factory()->create(['name' => 'Nama Lama', 'price' => 20000, 'stock' => 5]);

        $orderId = $this->postJson('/api/orders', [
            'items' => [['product_id' => $p->id, 'quantity' => 1]],
        ])->json('data.id');

        $p->update(['name' => 'Nama Baru', 'price' => 99999]);

        $this->getJson("/api/orders/{$orderId}")
            ->assertJsonPath('data.items.0.product_name', 'Nama Lama')
            ->assertJsonPath('data.items.0.price', 20000)
            ->assertJsonPath('data.total', 20000);
    }

    public function test_duplicate_items_are_merged(): void
    {
        $p = Product::factory()->create(['price' => 1000, 'stock' => 10]);

        $this->postJson('/api/orders', [
            'items' => [
                ['product_id' => $p->id, 'quantity' => 2],
                ['product_id' => $p->id, 'quantity' => 3],
            ],
        ])->assertCreated()
            ->assertJsonCount(1, 'data.items')
            ->assertJsonPath('data.items.0.quantity', 5)
            ->assertJsonPath('data.total', 5000);

        $this->assertSame(5, $p->fresh()->stock);
    }

    public function test_merged_duplicates_exceeding_stock_are_rejected(): void
    {
        $p = Product::factory()->create(['stock' => 4]);

        $this->postJson('/api/orders', [
            'items' => [
                ['product_id' => $p->id, 'quantity' => 3],
                ['product_id' => $p->id, 'quantity' => 3],
            ],
        ])->assertStatus(422);

        $this->assertSame(4, $p->fresh()->stock);
        $this->assertDatabaseCount('orders', 0);
    }

    public function test_insufficient_stock_returns_422_with_per_item_message(): void
    {
        $ok  = Product::factory()->create(['name' => 'Cukup', 'stock' => 10]);
        $bad = Product::factory()->create(['name' => 'Kurang', 'stock' => 1]);

        $this->postJson('/api/orders', [
            'items' => [
                ['product_id' => $ok->id, 'quantity' => 2],
                ['product_id' => $bad->id, 'quantity' => 5],
            ],
        ])->assertStatus(422)
            ->assertJsonStructure(['message', 'errors' => ["items.{$bad->id}"]])
            ->assertJsonMissingPath("errors.items.{$ok->id}");
    }

    public function test_failed_checkout_does_not_reduce_any_stock_or_create_order(): void
    {
        $ok  = Product::factory()->create(['stock' => 10]);
        $bad = Product::factory()->create(['stock' => 1]);

        $this->postJson('/api/orders', [
            'items' => [
                ['product_id' => $ok->id, 'quantity' => 2],
                ['product_id' => $bad->id, 'quantity' => 5],
            ],
        ])->assertStatus(422);

        $this->assertSame(10, $ok->fresh()->stock);
        $this->assertSame(1, $bad->fresh()->stock);
        $this->assertDatabaseCount('orders', 0);
        $this->assertDatabaseCount('order_items', 0);
    }

    public function test_out_of_stock_product_cannot_be_ordered(): void
    {
        $p = Product::factory()->create(['stock' => 0]);

        $this->postJson('/api/orders', ['items' => [['product_id' => $p->id, 'quantity' => 1]]])
            ->assertStatus(422);
    }

    public function test_order_exactly_equal_to_stock_succeeds(): void
    {
        $p = Product::factory()->create(['stock' => 3]);

        $this->postJson('/api/orders', ['items' => [['product_id' => $p->id, 'quantity' => 3]]])
            ->assertCreated();

        $this->assertSame(0, $p->fresh()->stock);
    }

    public function test_request_validation(): void
    {
        $this->postJson('/api/orders', [])->assertStatus(422)->assertJsonValidationErrors(['items']);
        $this->postJson('/api/orders', ['items' => []])->assertStatus(422)->assertJsonValidationErrors(['items']);

        $p = Product::factory()->create(['stock' => 5]);

        $this->postJson('/api/orders', ['items' => [['product_id' => $p->id, 'quantity' => 0]]])
            ->assertStatus(422)->assertJsonValidationErrors(['items.0.quantity']);

        $this->postJson('/api/orders', ['items' => [['product_id' => $p->id, 'quantity' => -2]]])
            ->assertStatus(422)->assertJsonValidationErrors(['items.0.quantity']);

        $this->postJson('/api/orders', ['items' => [['product_id' => $p->id, 'quantity' => 'abc']]])
            ->assertStatus(422)->assertJsonValidationErrors(['items.0.quantity']);

        $this->postJson('/api/orders', ['items' => [['product_id' => 999999, 'quantity' => 1]]])
            ->assertStatus(422)->assertJsonValidationErrors(['items.0.product_id']);

        $this->postJson('/api/orders', ['items' => [['quantity' => 1]]])
            ->assertStatus(422)->assertJsonValidationErrors(['items.0.product_id']);

        $this->assertDatabaseCount('orders', 0);
    }

    public function test_checkout_uses_row_locking_in_ascending_id_order(): void
    {
        $a = Product::factory()->create(['stock' => 5]);
        $b = Product::factory()->create(['stock' => 5]);

        DB::enableQueryLog();

        // Item dikirim terbalik; service harus tetap mengunci urut ID naik.
        $this->postJson('/api/orders', [
            'items' => [
                ['product_id' => $b->id, 'quantity' => 1],
                ['product_id' => $a->id, 'quantity' => 1],
            ],
        ])->assertCreated();

        $lockQuery = collect(DB::getQueryLog())
            ->first(fn($q) => str_contains(strtolower($q['query']), 'for update'));

        DB::disableQueryLog();

        $this->assertNotNull($lockQuery, 'Query SELECT ... FOR UPDATE tidak ditemukan.');
        $this->assertStringContainsString('order by "id" asc', strtolower($lockQuery['query']));
    }

    public function test_orders_index_and_show(): void
    {
        $p = Product::factory()->create(['stock' => 20, 'price' => 1000]);

        $first  = $this->postJson('/api/orders', ['items' => [['product_id' => $p->id, 'quantity' => 1]]])->json('data.id');
        $second = $this->postJson('/api/orders', ['items' => [['product_id' => $p->id, 'quantity' => 2]]])->json('data.id');

        $this->getJson('/api/orders')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.id', $second)
            ->assertJsonPath('data.0.items_count', 1)
            ->assertJsonPath('meta.total', 2);

        $this->getJson("/api/orders/{$first}")
            ->assertOk()
            ->assertJsonPath('data.id', $first)
            ->assertJsonCount(1, 'data.items');

        $this->getJson('/api/orders/999999')->assertNotFound()->assertJsonStructure(['message']);
    }
}