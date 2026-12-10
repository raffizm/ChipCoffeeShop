<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\DashboardController;
use Illuminate\Support\Facades\Route;

// PUBLIC ROUTES

// Product
Route::apiResource('products', ProductController::class)
    ->only(['index', 'show']);

// Category
Route::get('categories', [CategoryController::class, 'index']);

// Authentication
Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::get('me', [AuthController::class, 'me']);
    });
});

// Checkout: Guest dan Customer
Route::post('orders', [OrderController::class, 'store'])
    ->middleware('optional.auth');


// CUSTOMER ROUTES

Route::middleware(['auth:sanctum', 'role:customer'])
    ->prefix('customer')
    ->group(function () {

        // Riwayat pesanan Customer
        Route::get('/orders', [OrderController::class, 'myOrders']);

        // Detail pesanan Customer
        Route::get('/orders/{order}', [OrderController::class, 'myOrder']);
    });



// ADMIN ROUTES

Route::middleware(['auth:sanctum', 'role:admin'])
    ->group(function () {

        // Product management
        Route::apiResource('products', ProductController::class)
            ->except(['index', 'show']);

        // Melihat seluruh pesanan
        Route::get('orders', [OrderController::class, 'index']);

        // Melihat detail seluruh pesanan
        Route::get('orders/{order}', [OrderController::class, 'show']);

        // Dashboard Admin
        Route::get('admin/dashboard', [DashboardController::class, 'index']);
    });