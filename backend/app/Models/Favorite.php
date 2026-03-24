<?php
// ============================================================
// FILE: app/Models/Property.php
// ============================================================
namespace App\Models;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;
 
class Favorite extends Model {
    protected $fillable = ['user_id','property_id'];
    public function user() { return $this->belongsTo(User::class); }
    public function property() { return $this->belongsTo(Property::class); }
}
 