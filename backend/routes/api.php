<?php
// ============================================================
// FILE: routes/api.php
// ============================================================
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\PropertyController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\AdminPropertyController;
use App\Http\Controllers\Admin\AdminEnquiryController;
use App\Http\Controllers\Admin\AdminBookingController;
 
// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
 
Route::get('/properties', [PropertyController::class, 'index']);
Route::get('/properties/featured', [PropertyController::class, 'featured']);
Route::get('/properties/locations', [PropertyController::class, 'locations']);
Route::get('/properties/{slug}', [PropertyController::class, 'show']);
Route::get('/properties/{id}/similar', [PropertyController::class, 'similar']);
Route::post('/properties/{id}/enquiry', [PropertyController::class, 'submitEnquiry']);
Route::post('/enquiries', [PropertyController::class, 'submitGeneralEnquiry']); // Contact page
 
// Authenticated user routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::put('/me', [AuthController::class, 'updateProfile']);
 
    Route::post('/properties/{id}/favorite', [PropertyController::class, 'toggleFavorite']);
 
    Route::post('/bookings', [BookingController::class, 'store']);
    Route::get('/bookings', [BookingController::class, 'userBookings']);
    Route::put('/bookings/{id}/cancel', [BookingController::class, 'cancel']);
});
 
// Admin routes
Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'stats']);
 
    Route::get('/properties', [AdminPropertyController::class, 'index']);
    Route::post('/properties', [AdminPropertyController::class, 'store']);
    Route::put('/properties/{id}', [AdminPropertyController::class, 'update']);
    Route::delete('/properties/{id}', [AdminPropertyController::class, 'destroy']);
    Route::post('/properties/{id}/restore', [AdminPropertyController::class, 'restore']);
    Route::delete('/property-images/{id}', [AdminPropertyController::class, 'deleteImage']);
    Route::post('/properties/{id}/primary-image', [AdminPropertyController::class, 'setPrimaryImage']);
 
    Route::get('/enquiries', [AdminEnquiryController::class, 'index']);
    Route::put('/enquiries/{id}', [AdminEnquiryController::class, 'update']);
 
    Route::get('/bookings', [AdminBookingController::class, 'index']);
    Route::put('/bookings/{id}', [AdminBookingController::class, 'update']);
 
    Route::get('/users', function() {
        return response()->json(\App\Models\User::latest()->paginate(20));
    });
});