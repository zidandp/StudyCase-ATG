<?php

namespace Database\Seeders;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Database\Seeder;

class OrderSeeder extends Seeder
{
    public function run(): void
    {
        if (Order::count() > 0) {
            return;
        }

        $products = Product::query()->orderBy('id')->get();
        if ($products->count() < 10) {
            return;
        }

        $sampleOrders = [
            [
                'order_number' => 'ORD-20261209-DM0001',
                'customer_name' => 'Ibu Ratna Dewi',
                'customer_email' => 'ratna.dewi@example.com',
                'notes' => 'Tolong sertakan kartu ucapan: Selamat Ulang Tahun!',
                'items' => [
                    ['product' => $products[0], 'quantity' => 1],
                    ['product' => $products[6], 'quantity' => 1],
                ],
            ],
            [
                'order_number' => 'ORD-20261210-DM0002',
                'customer_name' => 'Dimas Pratama',
                'customer_email' => 'dimas.pratama@example.com',
                'notes' => 'Pakai pita hampers warna krem ya',
                'items' => [
                    ['product' => $products[8], 'quantity' => 1],
                    ['product' => $products[3], 'quantity' => 2],
                ],
            ],
        ];

        foreach ($sampleOrders as $entry) {
            $totalItems = 0;
            $totalAmount = 0;

            foreach ($entry['items'] as $line) {
                $totalItems += $line['quantity'];
                $totalAmount += $line['product']->price * $line['quantity'];
            }

            $order = Order::create([
                'order_number' => $entry['order_number'],
                'customer_name' => $entry['customer_name'],
                'customer_email' => $entry['customer_email'],
                'notes' => $entry['notes'],
                'total_items' => $totalItems,
                'total_amount' => $totalAmount,
                'status' => 'completed',
            ]);

            foreach ($entry['items'] as $line) {
                $product = $line['product'];
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'product_image_url' => $product->image_url,
                    'unit_price' => $product->price,
                    'quantity' => $line['quantity'],
                    'subtotal' => $product->price * $line['quantity'],
                ]);
            }
        }
    }
}
