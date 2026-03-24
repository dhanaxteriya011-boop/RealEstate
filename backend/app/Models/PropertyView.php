<?php
// ============================================================
// FILE: app/Models/Property.php
// ============================================================
namespace App\Models;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;
 
class PropertyView extends Model {
    protected $fillable = ['property_id','ip_address','user_id'];
    public function property() { return $this->belongsTo(Property::class); }
}
 