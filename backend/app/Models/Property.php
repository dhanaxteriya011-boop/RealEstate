<?php
// ============================================================
// FILE: app/Models/Property.php
// ============================================================
namespace App\Models;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;
 
class Property extends Model {
    use HasFactory, SoftDeletes;
 
    protected $fillable = [
        'property_id','title','slug','description','type','listing_type','grade',
        'location','area','city','state','pincode','latitude','longitude',
        'price','price_unit','price_on_request','total_area','available_area',
        'floors','total_storeys','year_built','airport_distance','parking_info',
        'transport_info','food_court','amenities','nearby_hotels','nearby_restaurants',
        'status','is_featured','contact_name','contact_phone','contact_email',
        'last_updated','user_id','views_count','favorites_count','enquiries_count'
    ];
 
    protected $casts = [
        'amenities' => 'array',
        'price_on_request' => 'boolean',
        'is_featured' => 'boolean',
        'last_updated' => 'date',
    ];
 
    protected static function boot() {
        parent::boot();
        static::creating(function ($property) {
            if (!$property->slug) {
                $property->slug = Str::slug($property->title) . '-' . Str::random(6);
            }
        });
    }
 
    public function images() { return $this->hasMany(PropertyImage::class)->orderBy('sort_order'); }
    public function primaryImage() { return $this->hasOne(PropertyImage::class)->where('is_primary', true); }
    public function floorPlans() { return $this->hasMany(FloorPlan::class); }
    public function bookings() { return $this->hasMany(Booking::class); }
    public function enquiries() { return $this->hasMany(Enquiry::class); }
    public function favorites() { return $this->hasMany(Favorite::class); }
    public function views() { return $this->hasMany(PropertyView::class); }
    public function addedBy() { return $this->belongsTo(User::class, 'user_id'); }
 
    public function scopeActive($query) { return $query->where('status', 'active'); }
    public function scopeFeatured($query) { return $query->where('is_featured', true); }
    public function scopeForRent($query) { return $query->whereIn('listing_type', ['rent', 'both']); }
    public function scopeForSale($query) { return $query->whereIn('listing_type', ['sale', 'both']); }
}
 