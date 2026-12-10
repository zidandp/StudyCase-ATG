<?php

namespace Tests\Feature;

use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_list_search_and_filter_products(): void
    {
        Product::create([
            'name' => 'Mechanical Keyboard Pro',
            'description' => 'Wireless mechanical keyboard.',
            'price' => 1200000,
            'category' => 'Electronics',
            'stock' => 10,
            'image_url' => 'https://example.com/kb.jpg',
        ]);

        Product::create([
            'name' => 'Canvas Tote Bag',
            'description' => 'Everyday carry tote.',
            'price' => 250000,
            'category' => 'Fashion',
            'stock' => 5,
            'image_url' => null,
        ]);

        $allResponse = $this->getJson('/api/products');
        $allResponse->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('meta.total', 2);

        $searchResponse = $this->getJson('/api/products?search=keyboard');
        $searchResponse->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Mechanical Keyboard Pro');

        $categoryResponse = $this->getJson('/api/products?category=Fashion');
        $categoryResponse->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Canvas Tote Bag');
    }

    public function test_can_create_show_update_and_delete_product(): void
    {
        $createResponse = $this->postJson('/api/products', [
            'name' => 'USB-C Hub',
            'description' => '7-in-1 aluminum adapter.',
            'price' => 450000,
            'category' => 'Accessories',
            'stock' => 12,
            'image_url' => 'https://example.com/hub.jpg',
        ]);

        $createResponse->assertCreated()
            ->assertJsonPath('data.name', 'USB-C Hub')
            ->assertJsonPath('data.stock', 12);

        $productId = $createResponse->json('data.id');

        $this->getJson("/api/products/{$productId}")
            ->assertOk()
            ->assertJsonPath('data.id', $productId);

        $this->putJson("/api/products/{$productId}", [
            'name' => 'USB-C Hub Gen 2',
            'description' => 'Updated 8-in-1 adapter.',
            'price' => 520000,
            'category' => 'Accessories',
            'stock' => 20,
            'image_url' => 'https://example.com/hub2.jpg',
        ])
            ->assertOk()
            ->assertJsonPath('data.name', 'USB-C Hub Gen 2')
            ->assertJsonPath('data.price', 520000);

        $this->deleteJson("/api/products/{$productId}")
            ->assertOk();

        $this->assertDatabaseMissing('products', ['id' => $productId]);
    }

    public function test_product_creation_validates_required_and_numeric_fields(): void
    {
        $response = $this->postJson('/api/products', [
            'name' => '',
            'price' => -100,
            'stock' => -1,
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'description', 'price', 'category', 'stock']);
    }
}
