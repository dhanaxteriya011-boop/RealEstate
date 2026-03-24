<?php
// ============================================================
// FILE: app/Models/Property.php
// ============================================================
namespace App\Models;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;
 
class PropertyImage extends Model {
    protected $fillable = ['property_id','image_path','caption','is_primary','sort_order'];
    protected $casts = ['is_primary' => 'boolean'];
    public function property() { return $this->belongsTo(Property::class); }
    public function getImageUrlAttribute() { return asset('storage/' . $this->image_path); }
}
 