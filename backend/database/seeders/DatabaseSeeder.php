<?php

namespace Database\Seeders;
use App\Models\{User, Property, PropertyImage};
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
 
class DatabaseSeeder extends Seeder {
    public function run(): void {
        // Create admin
        User::create([
            'name' => 'Admin User',
            'email' => 'admin@propelite.com',
            'password' => Hash::make('admin123'),
            'role' => 'admin',
        ]);
 
        // Create test user
        User::create([
            'name' => 'Test User',
            'email' => 'user@propelite.com',
            'password' => Hash::make('user123'),
            'role' => 'user',
        ]);
 
        // Create sample properties
        $properties = [
            [
                'property_id' => 'IND-P-001EHZ',
                'title' => 'Brigade World Trade Center - Tower A',
                'slug' => 'brigade-world-trade-center-tower-a',
                'description' => 'Brigade World Trade Center is a Grade A building in Chennai. The commercial estate scores well geographically...',
                'type' => 'office',
                'listing_type' => 'rent',
                'grade' => 'A',
                'location' => 'OMR, Perungudi',
                'area' => 'Perungudi',
                'city' => 'Chennai',
                'state' => 'Tamil Nadu',
                'latitude' => 12.9698,
                'longitude' => 80.2432,
                'price_on_request' => true,
                'total_area' => 50000,
                'floors' => 1,
                'total_storeys' => 28,
                'year_built' => 2020,
                'airport_distance' => '15.7 KM to Chennai International Airport',
                'parking_info' => 'In House',
                'transport_info' => 'Perungudi Bus Station - 2 KM, Perungudi Railway Station - 3 KM',
                'food_court' => 'Not Available',
                'amenities' => ['CCTV', 'Security', 'Power Backup', 'High Speed Lifts', 'Gym'],
                'nearby_hotels' => 'Holiday Inn (5 star)- 3.8 KM; Ibis (5 star)- 7.3 KM',
                'nearby_restaurants' => 'Barbeque Nation - 2.8 KM; Sangeetha Veg Restaurant - 2.7 KM',
                'contact_name' => 'PropElite Team',
                'contact_phone' => '+91-8657580000',
                'contact_email' => 'info@propelite.com',
                'status' => 'active',
                'is_featured' => true,
                'last_updated' => '2025-04-10',
                'user_id' => 1,
            ],
        ];
 
        foreach ($properties as $prop) {
            Property::create($prop);
        }
    }
}
 