<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrderCheckoutApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_checkout_creates_order_snapshots_and_decrements_stock(): void
    {
        $keyboard = Product::create([
            'name' => 'Compact Keyboard',
            'description' => 'Tactile switches.',
            'price' => 1000000,
            'category' => 'Electronics',
            'stock' => 5,
            'image_url' => 'https://example.com/kb.jpg',
        ]);

        $mug = Product::create([
            'name' => 'Ceramic Mug',
            'description' => 'Matte mug.',
            'price' => 150000,
            'category' => 'Home & Living',
            'stock' => 8,
            'image_url' => null,
        ]);

        $response = $this->postJson('/api/orders', [
            'customer_name' => 'Siti Aminah',
            'customer_email' => 'siti@example.com',
            'notes' => 'Deliver before 5pm',
            'items' => [
                ['product_id' => $keyboard->id, 'quantity' => 2],
                ['product_id' => $mug->id, 'quantity' => 3],
            ],
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.customer_name', 'Siti Aminah')
            ->assertJsonPath('data.total_items', 5)
            ->assertJsonPath('data.total_amount', 2450000)
            ->assertJsonCount(2, 'data.items');

        $this->assertEquals(3, $keyboard->fresh()->stock);
        $this->assertEquals(5, $mug->fresh()->stock);
        $this->assertDatabaseCount('orders', 1);
        $this->assertDatabaseCount('order_items', 2);
    }

    public function test_checkout_rolls_back_atomically_when_any_item_exceeds_stock(): void
    {
        $availableProduct = Product::create([
            'name' => 'Desk Lamp',
            'description' => 'LED lamp.',
            'price' => 300000,
            'category' => 'Home & Living',
            'stock' => 10,
            'image_url' => null,
        ]);

        $limitedProduct = Product::create([
            'name' => 'Limited Mouse',
            'description' => 'Ergonomic mouse.',
            'price' => 500000,
            'category' => 'Electronics',
            'stock' => 2,
            'image_url' => null,
        ]);

        $response = $this->postJson('/api/orders', [
            'items' => [
                ['product_id' => $availableProduct->id, 'quantity' => 3],
                ['product_id' => $limitedProduct->id, 'quantity' => 4],
            ],
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['items']);

        $this->assertEquals(10, $availableProduct->fresh()->stock);
        $this->assertEquals(2, $limitedProduct->fresh()->stock);
        $this->assertDatabaseCount('orders', 0);
        $this->assertDatabaseCount('order_items', 0);
    }

    public function test_checkout_aggregates_duplicate_product_ids_before_stock_check(): void
    {
        $product = Product::create([
            'name' => 'Travel Tumbler',
            'description' => 'Insulated tumbler.',
            'price' => 200000,
            'category' => 'Accessories',
            'stock' => 3,
            'image_url' => null,
        ]);

        $response = $this->postJson('/api/orders', [
            'items' => [
                ['product_id' => $product->id, 'quantity' => 2],
                ['product_id' => $product->id, 'quantity' => 2],
            ],
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['items']);

        $this->assertEquals(3, $product->fresh()->stock);
        $this->assertDatabaseCount('orders', 0);
    }

    public function test_deleting_product_preserves_historical_order_items_and_admin_can_list_and_show_orders(): void
    {
        $product = Product::create([
            'name' => 'Analog Watch',
            'description' => 'Minimalist watch.',
            'price' => 750000,
            'category' => 'Fashion',
            'stock' => 4,
            'image_url' => 'https://example.com/watch.jpg',
        ]);

        $orderRes = $this->postJson('/api/orders', [
            'customer_name' => 'Andi',
            'items' => [
                ['product_id' => $product->id, 'quantity' => 1],
            ],
        ])->assertCreated();

        $orderId = $orderRes->json('data.id');

        $this->deleteJson("/api/products/{$product->id}")->assertOk();

        $this->getJson('/api/orders')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->getJson("/api/orders/{$orderId}")
            ->assertOk()
            ->assertJsonPath('data.items.0.product_name', 'Analog Watch')
            ->assertJsonPath('data.items.0.product_id', null);

        $this->assertEquals(1, Order::count());
    }
}
