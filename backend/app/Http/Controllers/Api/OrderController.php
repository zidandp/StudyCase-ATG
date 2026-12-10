<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreOrderRequest;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    public function index(): JsonResponse
    {
        $orders = Order::query()
            ->with('items')
            ->latest('id')
            ->get();

        return response()->json([
            'data' => $orders,
        ]);
    }

    public function show(Order $order): JsonResponse
    {
        return response()->json([
            'data' => $order->load('items'),
        ]);
    }

    public function store(StoreOrderRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $aggregatedQuantities = [];
        foreach ($validated['items'] as $line) {
            $productId = (int) $line['product_id'];
            $aggregatedQuantities[$productId] = ($aggregatedQuantities[$productId] ?? 0) + (int) $line['quantity'];
        }

        $order = DB::transaction(function () use ($validated, $aggregatedQuantities) {
            $productIds = array_keys($aggregatedQuantities);
            sort($productIds);

            $products = Product::query()
                ->whereIn('id', $productIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $stockErrors = [];
            foreach ($aggregatedQuantities as $productId => $requestedQty) {
                $product = $products->get($productId);
                if (! $product) {
                    $stockErrors[] = "Produk #{$productId} tidak ditemukan.";
                    continue;
                }

                if ($product->stock < $requestedQty) {
                    $stockErrors[] = "Stok {$product->name} tidak mencukupi. Tersedia: {$product->stock}, diminta: {$requestedQty}.";
                }
            }

            if ($stockErrors !== []) {
                throw ValidationException::withMessages([
                    'items' => $stockErrors,
                ]);
            }

            $totalItems = 0;
            $totalAmount = 0;
            $lineSnapshots = [];

            foreach ($aggregatedQuantities as $productId => $qty) {
                $product = $products->get($productId);
                $unitPrice = (int) $product->price;
                $subtotal = $unitPrice * $qty;

                $totalItems += $qty;
                $totalAmount += $subtotal;

                $lineSnapshots[] = [
                    'product' => $product,
                    'quantity' => $qty,
                    'unit_price' => $unitPrice,
                    'subtotal' => $subtotal,
                ];
            }

            $customerName = trim((string) ($validated['customer_name'] ?? ''));
            $now = now();

            $order = Order::create([
                'order_number' => 'ORD-'.$now->format('Ymd').'-'.Str::upper(Str::random(6)),
                'customer_name' => $customerName !== '' ? $customerName : 'Guest',
                'customer_email' => $validated['customer_email'] ?? null,
                'notes' => $validated['notes'] ?? null,
                'total_items' => $totalItems,
                'total_amount' => $totalAmount,
                'status' => 'completed',
            ]);

            $orderItemRows = [];
            foreach ($lineSnapshots as $snapshot) {
                /** @var Product $product */
                $product = $snapshot['product'];

                $orderItemRows[] = [
                    'order_id' => $order->id,
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'product_image_url' => $product->image_url,
                    'unit_price' => $snapshot['unit_price'],
                    'quantity' => $snapshot['quantity'],
                    'subtotal' => $snapshot['subtotal'],
                    'created_at' => $now,
                    'updated_at' => $now,
                ];

                $product->decrement('stock', $snapshot['quantity']);
            }

            OrderItem::insert($orderItemRows);

            return $order->load('items');
        });

        return response()->json([
            'message' => 'Order placed successfully',
            'data' => $order,
        ], 201);
    }
}
