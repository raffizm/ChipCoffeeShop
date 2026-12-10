<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\ProductService;
use Illuminate\Http\JsonResponse;

class CategoryController extends Controller
{
    public function index(ProductService $products): JsonResponse
    {
        return response()->json(['data' => $products->categories()]);
    }
}