<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
        'price',
        'image',
        'category',
        'stock',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'stock' => 'integer',
    ];

    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function scopeSearch($query, ?string $term)
    {
        return $query->when($term, function ($q) use ($term) {
            $escaped = addcslashes(mb_strtolower($term), '\\%_');
            $q->whereRaw('LOWER(name) LIKE ?', ["%{$escaped}%"]);
        });
    }

    public function scopeCategory($query, ?string $category)
    {
        return $query->when($category, fn($q) => $q->where('category', $category));
    }
}