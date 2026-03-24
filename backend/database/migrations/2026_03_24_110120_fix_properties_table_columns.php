<?php
// ============================================================
// Run: php artisan make:migration fix_properties_table_columns
// Paste this into the generated file
// ============================================================
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('properties', function (Blueprint $table) {
            // Add 'address' as alias — frontend sends 'address', DB stores as 'location'
            // The controller now maps address→location so no DB change needed there.

            // Add missing columns that the frontend form sends
            if (!Schema::hasColumn('properties', 'contact_company')) {
                $table->string('contact_company')->nullable()->after('contact_email');
            }
            if (!Schema::hasColumn('properties', 'is_active')) {
                $table->boolean('is_active')->default(true)->after('is_featured');
            }

            // Fix 'floors' — was integer, needs to be string (frontend sends "G, 1-5")
            $table->string('floors')->nullable()->change();

            // Fix status enum — add 'available' as valid value
            // Easiest fix: change to string
            $table->string('status')->default('active')->change();

            // Add 'listing_type' to support 'lease' in addition to rent/sale/both
            $table->string('listing_type')->default('rent')->change();
        });
    }

    public function down(): void
    {
        Schema::table('properties', function (Blueprint $table) {
            $table->dropColumn(['contact_company', 'is_active']);
            $table->integer('floors')->nullable()->change();
        });
    }
};

