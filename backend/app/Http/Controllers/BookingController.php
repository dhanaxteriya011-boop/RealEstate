<?php
// ============================================================
// FILE: app/Http/Controllers/Auth/AuthController.php
// ============================================================
namespace App\Http\Controllers;
use App\Models\Booking;
use Illuminate\Http\Request;
 
class BookingController extends Controller {
    public function store(Request $request) {
        $validated = $request->validate([
            'property_id' => 'required|exists:properties,id',
            'viewing_date' => 'required|date|after:now',
            'notes' => 'nullable|string',
        ]);
        $booking = Booking::create([...$validated, 'user_id' => $request->user()->id]);
        return response()->json(['booking' => $booking->load('property'), 'message' => 'Viewing scheduled!'], 201);
    }
 
    public function userBookings(Request $request) {
        $bookings = Booking::with(['property.primaryImage'])
            ->where('user_id', $request->user()->id)
            ->orderBy('viewing_date', 'desc')->get();
        return response()->json($bookings);
    }
 
    public function cancel(Request $request, $id) {
        $booking = Booking::where('id', $id)->where('user_id', $request->user()->id)->firstOrFail();
        $booking->update(['status' => 'cancelled']);
        return response()->json(['message' => 'Booking cancelled']);
    }
}