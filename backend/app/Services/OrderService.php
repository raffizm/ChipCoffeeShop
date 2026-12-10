<?php

namespace App\Services;

use App\Exceptions\InsufficientStockException;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class OrderService
{
    /**
     * @param array<int, array{product_id: int, quantity: int}> $items
     * @param array{
     *   customer_name: string,
     *   customer_email: string,
     *   customer_phone: string,
     *   shipping_address: string
     * } $customer
     */
    public function checkout(
        array $items,
        array $customer,
        ?int $userId = null
    ): Order {
        $items = $this->mergeItems($items);

        return DB::transaction(function () use (
            $items,
            $customer,
            $userId
        ) {
            $products = Product::query()
                ->whereIn('id', array_keys($items))
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $this->assertStockAvailable($items, $products);

            $order = Order::create([
                'user_id' => $userId,
                'order_number' => $this->generateOrderNumber(),
                'customer_name' => $customer['customer_name'],
                'customer_email' => $customer['customer_email'],
                'customer_phone' => $customer['customer_phone'],
                'shipping_address' => $customer['shipping_address'],
                'total' => 0,
            ]);

            $totalCents = 0;

            foreach ($items as $productId => $quantity) {
                $product = $products[$productId];

                $priceCents = $this->toCents($product->price);
                $lineCents = $priceCents * $quantity;

                $order->items()->create([
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'price' => $this->fromCents($priceCents),
                    'quantity' => $quantity,
                    'subtotal' => $this->fromCents($lineCents),
                ]);

                $product->decrement('stock', $quantity);

                $totalCents += $lineCents;
            }

            $order->update([
                'total' => $this->fromCents($totalCents),
            ]);

            return $order->load('items');
        }, 3);
    }

    private function mergeItems(array $items): array
    {
        $merged = [];

        foreach ($items as $item) {
            $id = (int) $item['product_id'];

            $merged[$id] = ($merged[$id] ?? 0)
                + (int) $item['quantity'];
        }

        ksort($merged);

        return $merged;
    }

    private function assertStockAvailable(
        array $items,
        $products
    ): void {
        $errors = [];

        foreach ($items as $productId => $quantity) {
            $product = $products->get($productId);
            $key = "items.{$productId}";

            if (! $product) {
                $errors[$key] = [
                    'Produk tidak ditemukan.',
                ];
            } elseif ($product->stock < $quantity) {
                $errors[$key] = [
                    "Stok {$product->name} tidak mencukupi. "
                        . "Tersedia: {$product->stock}, "
                        . "diminta: {$quantity}.",
                ];
            }
        }

        if ($errors) {
            throw new InsufficientStockException($errors);
        }
    }

    private function generateOrderNumber(): string
    {
        return 'ORD-'
            . now()->format('Ymd')
            . '-'
            . strtoupper(Str::random(6));
    }

    private function toCents(string|float|int $amount): int
    {
        return (int) round(((float) $amount) * 100);
    }

    private function fromCents(int $cents): string
    {
        return number_format($cents / 100, 2, '.', '');
    }
}