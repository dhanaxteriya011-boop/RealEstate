<?php
// ============================================================
// FILE: app/Models/Property.php
// ============================================================
namespace App\Models;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;
 
class Enquiry extends Model {
    protected $fillable = [
        'property_id','salutation','first_name','last_name','email','phone',
        'company','city','message','enquiry_type','wants_communications','status'
    ];
    protected $casts = ['wants_communications' => 'boolean'];
    public function property() { return $this->belongsTo(Property::class); }
}
 