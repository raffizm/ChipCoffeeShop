<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $items = $this->input('items');

        if (! is_array($items)) {
            return;
        }

        $merged = [];
        $invalid = [];

        foreach ($items as $item) {
            $productId = is_array($item)
                ? ($item['product_id'] ?? null)
                : null;

            $quantity = is_array($item)
                ? ($item['quantity'] ?? null)
                : null;

            if (
                ! is_numeric($productId) ||
                ! is_numeric($quantity) ||
                (int) $productId != $productId ||
                (int) $quantity != $quantity
            ) {
                $invalid[] = $item;
                continue;
            }

            $productId = (int) $productId;

            if (isset($merged[$productId])) {
                $merged[$productId]['quantity'] += (int) $quantity;
            } else {
                $merged[$productId] = [
                    'product_id' => $productId,
                    'quantity' => (int) $quantity,
                ];
            }
        }

        $this->merge([
            'items' => array_merge(
                array_values($merged),
                $invalid
            ),
        ]);
    }

    public function rules(): array
    {
        return [
            'customer_name' => [
                'required',
                'string',
                'max:255',
            ],
            'customer_email' => [
                'required',
                'email',
                'max:255',
            ],
            'customer_phone' => [
                'required',
                'string',
                'max:30',
            ],
            'shipping_address' => [
                'required',
                'string',
                'max:2000',
            ],
            'items' => [
                'required',
                'array',
                'min:1',
                'max:50',
            ],
            'items.*.product_id' => [
                'required',
                'integer',
                'exists:products,id',
            ],
            'items.*.quantity' => [
                'required',
                'integer',
                'min:1',
                'max:10000',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'customer_name.required' =>
            'Nama customer wajib diisi.',
            'customer_email.required' =>
            'Email customer wajib diisi.',
            'customer_email.email' =>
            'Format email tidak valid.',
            'customer_phone.required' =>
            'Nomor telepon wajib diisi.',
            'shipping_address.required' =>
            'Alamat pengiriman wajib diisi.',
            'items.required' =>
            'Keranjang tidak boleh kosong.',
            'items.min' =>
            'Keranjang tidak boleh kosong.',
            'items.*.product_id.exists' =>
            'Produk tidak ditemukan.',
            'items.*.quantity.min' =>
            'Jumlah minimal 1.',
        ];
    }
}