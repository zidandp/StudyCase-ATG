<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_number', 50)->unique();
            $table->string('customer_name', 120)->default('Guest');
            $table->string('customer_email', 180)->nullable();
            $table->text('notes')->nullable();
            $table->unsignedInteger('total_items');
            $table->unsignedBigInteger('total_amount');
            $table->string('status', 30)->default('completed');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
