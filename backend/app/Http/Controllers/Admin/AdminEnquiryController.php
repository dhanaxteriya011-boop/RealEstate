<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Enquiry;
use Illuminate\Http\Request;

class AdminEnquiryController extends Controller
{
    public function index(Request $request)
    {
        $query = Enquiry::with('property:id,title,city');

        // Only filter when not 'all' — THIS was causing the 500
        if ($request->status && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->search) {
            $search = '%' . $request->search . '%';
            $query->where(function ($q) use ($search) {
                $q->where('first_name', 'like', $search)
                  ->orWhere('last_name',  'like', $search)
                  ->orWhere('email',      'like', $search)
                  ->orWhere('phone',      'like', $search);
            });
        }

        return response()->json($query->latest()->paginate(20));
    }

    public function updateStatus(Request $request, $id)
    {
        $request->validate(['status' => 'required|string']);
        $enquiry = Enquiry::findOrFail($id);
        $enquiry->update(['status' => $request->status]);
        return response()->json(['message' => 'Status updated', 'data' => $enquiry]);
    }

    public function destroy($id)
    {
        Enquiry::findOrFail($id)->delete();
        return response()->json(['message' => 'Enquiry deleted']);
    }
}