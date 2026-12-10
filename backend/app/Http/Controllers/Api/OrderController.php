<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreOrderRequest;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class OrderController extends Controller
{
    public function __construct(
        private OrderService $orders
    ) {}

    public function index(
        Request $request
    ): AnonymousResourceCollection {
        $perPage = min(
            max((int) $request->query('per_page', 12), 1),
            100
        );

        $orders = Order::query()
            ->withCount('items')
            ->orderByDesc('id')
            ->paginate($perPage);

        return OrderResource::collection($orders);
    }

    public function show(Order $order): OrderResource
    {
        return new OrderResource(
            $order->load('items')
        );
    }

    public function myOrders(
        Request $request
    ): AnonymousResourceCollection {
        $perPage = min(
            max((int) $request->query('per_page', 12), 1),
            100
        );

        $orders = Order::query()
            ->where('user_id', $request->user()->id)
            ->withCount('items')
            ->orderByDesc('id')
            ->paginate($perPage);

        return OrderResource::collection($orders);
    }

    public function myOrder(
        Request $request,
        int $order
    ): OrderResource {
        $order = Order::query()
            ->where('user_id', $request->user()->id)
            ->with('items')
            ->findOrFail($order);

        return new OrderResource($order);
    }

    public function store(
        StoreOrderRequest $request
    ): JsonResponse {
        $validated = $request->validated();

        $customer = [
            'customer_name' => $validated['customer_name'],
            'customer_email' => $validated['customer_email'],
            'customer_phone' => $validated['customer_phone'],
            'shipping_address' => $validated['shipping_address'],
        ];

        $order = $this->orders->checkout(
            $validated['items'],
            $customer,
            $request->user()?->id
        );

        return (new OrderResource($order))
            ->response()
            ->setStatusCode(201);
    }
}