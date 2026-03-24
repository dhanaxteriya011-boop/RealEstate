<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
       Schema::create('properties', function (Blueprint $table) {
            $table->id();
            $table->string('property_id')->unique(); // e.g. IND-P-001EHZ
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('description');
            $table->enum('type', ['office', 'commercial', 'retail', 'industrial', 'residential', 'land'])->default('office');
            $table->enum('listing_type', ['rent', 'sale', 'both'])->default('rent');
            $table->enum('grade', ['A', 'A+', 'B', 'B+', 'C'])->nullable();
            $table->string('location');
            $table->string('area');       // e.g. OMR, Perungudi
            $table->string('city');
            $table->string('state')->default('Tamil Nadu');
            $table->string('pincode')->nullable();
            $table->decimal('latitude', 10, 8)->nullable();
            $table->decimal('longitude', 11, 8)->nullable();
            $table->decimal('price', 15, 2)->nullable();
            $table->string('price_unit')->default('per sqft/month'); // negotiable, per sqft
            $table->boolean('price_on_request')->default(false);
            $table->integer('total_area')->nullable(); // sq ft
            $table->integer('available_area')->nullable();
            $table->integer('floors')->nullable();
            $table->integer('total_storeys')->nullable();
            $table->integer('year_built')->nullable();
            // Building Info
            $table->string('airport_distance')->nullable();
            $table->string('parking_info')->nullable();
            $table->string('transport_info')->nullable();
            $table->string('food_court')->nullable();
            $table->text('amenities')->nullable(); // JSON
            $table->text('nearby_hotels')->nullable();
            $table->text('nearby_restaurants')->nullable();
            // Meta
            $table->enum('status', ['active', 'inactive', 'draft'])->default('draft');
            $table->boolean('is_featured')->default(false);
            $table->string('contact_name')->nullable();
            $table->string('contact_phone')->nullable();
            $table->string('contact_email')->nullable();
            $table->integer('views_count')->default(0);
            $table->integer('favorites_count')->default(0);
            $table->integer('enquiries_count')->default(0);
            $table->date('last_updated')->nullable();
            $table->foreignId('user_id')->constrained()->onDelete('cascade'); // admin who added
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('personal_access_tokens');
    }
};
