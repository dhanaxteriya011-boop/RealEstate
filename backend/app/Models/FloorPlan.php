<?php
// ============================================================
// FILE: app/Models/Property.php
// ============================================================
namespace App\Models;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;
 
class FloorPlan extends Model {
    protected $fillable = ['property_id','title','file_path','floor_number','area'];
    public function property() { return $this->belongsTo(Property::class); }
    public function getFileUrlAttribute() { return asset('storage/' . $this->file_path); }
}