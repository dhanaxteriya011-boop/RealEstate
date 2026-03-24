<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens; // ← add this import

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable; // ← add HasApiTokens here

    protected $fillable = ['name','email','phone','company','role','salutation','city','avatar','password'];
    protected $hidden = ['password','remember_token'];
    protected $casts = ['email_verified_at' => 'datetime', 'password' => 'hashed'];

    public function favorites() { return $this->hasMany(Favorite::class); }
    public function bookings() { return $this->hasMany(Booking::class); }
    public function isAdmin() { return $this->role === 'admin'; }
    public function favoriteProperties() {
        return $this->belongsToMany(Property::class, 'favorites')->withTimestamps();
    }
}