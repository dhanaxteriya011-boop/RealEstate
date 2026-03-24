<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use Illuminate\Http\Request;

class AdminBookingController extends Controller
{
    public function index(Request $request)
    {
        $query = Booking::with(['user:id,name,email', 'property:id,title,city']);

        if ($request->status && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->search) {
            $search = '%' . $request->search . '%';
            $query->whereHas('user', function ($q) use ($search) {
                $q->where('name',  'like', $search)
                  ->orWhere('email', 'like', $search);
            });
        }

        return response()->json($query->latest()->paginate(20));
    }

    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:pending,confirmed,cancelled,completed',
        ]);
        $booking = Booking::findOrFail($id);
        $booking->update(['status' => $request->status]);
        return response()->json(['message' => 'Status updated', 'data' => $booking]);
    }
}