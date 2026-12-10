<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $products = [
            [
                'name' => 'Nastar Wisjman Premium (500g)',
                'description' => 'Kue nastar klasik dengan mentega Wisjman asli dan isian selai nanas madu panggang yang lembut lumer di mulut.',
                'price' => 135000,
                'category' => 'Kue Kering',
                'stock' => 14,
                'image_url' => 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Kastengel Keju Edam Renyah (400g)',
                'description' => 'Kue kering gurih dengan campuran keju Edam dan Cheddar tua, dipanggang keemasan hingga renyah merata.',
                'price' => 125000,
                'category' => 'Kue Kering',
                'stock' => 10,
                'image_url' => 'https://images.unsplash.com/photo-1618923850107-d1a234d7a73a?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Putri Salju Kacang Mede (450g)',
                'description' => 'Kue lembut beraroma kacang mede panggang dengan balutan gula halus dingin yang manisnya pas.',
                'price' => 110000,
                'category' => 'Kue Kering',
                'stock' => 12,
                'image_url' => 'https://images.unsplash.com/photo-1481391319762-47dff72954d9?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Soft Baked Choco Chunk Cookie (Box isi 4)',
                'description' => 'Soft cookies tebal dengan dark chocolate chunk 60%, pinggiran renyah, dan tengah yang gooey hangat.',
                'price' => 78000,
                'category' => 'Cookies',
                'stock' => 18,
                'image_url' => 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Matcha White Choco Cookie (Box isi 4)',
                'description' => 'Perpaduan bubuk uji matcha autentik dan potongan cokelat putih manis tanpa rasa pahit berlebih.',
                'price' => 85000,
                'category' => 'Cookies',
                'stock' => 9,
                'image_url' => 'https://images.unsplash.com/photo-1621303837174-89787a7d4729?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Red Velvet Cream Cheese Cookie (Box isi 4)',
                'description' => 'Soft cookie red velvet kakao dengan isian cream cheese lembut di tengahnya. Dipanggang terbatas harian.',
                'price' => 88000,
                'category' => 'Cookies',
                'stock' => 0, // Edge case: stok habis
                'image_url' => 'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Fudgy Brownies Panggang Sekat (20x20 cm)',
                'description' => 'Brownies cokelat pekat dengan shiny crust renyah di atas dan tekstur fudgy lembut berisi 16 potong sekat.',
                'price' => 115000,
                'category' => 'Cake & Brownies',
                'stock' => 8,
                'image_url' => 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Burnt Basque Cheesecake Mini (14 cm)',
                'description' => 'Cheesecake panggang suhu tinggi dengan bagian luar terkaramelisasi wangi dan bagian dalam creamy lembut.',
                'price' => 165000,
                'category' => 'Cake & Brownies',
                'stock' => 6,
                'image_url' => 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Hampers Spesial DapurMama (Isi 3 Toples)',
                'description' => 'Paket hantaran eksklusif berisi Nastar, Kastengel, dan Putri Salju dalam boks pita lengkap dengan kartu ucapan.',
                'price' => 285000,
                'category' => 'Hampers',
                'stock' => 2, // Edge case: stok menipis
                'image_url' => 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Bolen Pisang Cokelat Keju Lumer (Isi 6)',
                'description' => 'Pastry berlapis renyah berisi pisang raja manis, cokelat lumer, dan keju parut yang cocok untuk teman minum teh.',
                'price' => 65000,
                'category' => 'Hampers',
                'stock' => 16,
                'image_url' => 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
            ],
        ];

        foreach ($products as $item) {
            Product::updateOrCreate(
                ['name' => $item['name']],
                $item
            );
        }
    }
}
