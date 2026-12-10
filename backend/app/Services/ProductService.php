<?php

namespace App\Services;

use App\Models\Product;
use Illuminate\Http\UploadedFile;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Storage;

class ProductService
{
    public function paginate(array $filters): LengthAwarePaginator
    {
        $perPage = min(max((int) ($filters['per_page'] ?? 12), 1), 100);

        return Product::query()
            ->search($filters['search'] ?? null)
            ->category($filters['category'] ?? null)
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    public function create(array $data): Product
    {
        if (isset($data['image']) && $data['image'] instanceof UploadedFile) {
            $data['image'] = $data['image']->store('products', 'public');
        }

        return Product::create($data);
    }

    public function update(Product $product, array $data): Product
    {
        if (isset($data['image']) && $data['image'] instanceof UploadedFile) {
            // Hapus gambar lama jika tersimpan secara lokal
            $this->deleteImage($product->image);

            // Simpan gambar baru
            $data['image'] = $data['image']->store('products', 'public');
        }

        // Jika tidak ada upload gambar baru, image lama tetap dipertahankan
        $product->update($data);

        return $product->refresh();
    }

    public function delete(Product $product): void
    {
        $this->deleteImage($product->image);

        $product->delete();
    }

    private function deleteImage(?string $image): void
    {
        if (
            $image &&
            !filter_var($image, FILTER_VALIDATE_URL) &&
            Storage::disk('public')->exists($image)
        ) {
            Storage::disk('public')->delete($image);
        }
    }

    public function categories(): array
    {
        return Product::query()
            ->select('category')
            ->distinct()
            ->orderBy('category')
            ->pluck('category')
            ->all();
    }
}