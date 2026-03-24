<?php
// ============================================================
// FILE: app/Http/Controllers/Auth/AuthController.php
// ============================================================
namespace App\Http\Controllers;
use App\Models\{Property, PropertyView, Favorite, Enquiry};
use Illuminate\Http\Request;
 
class PropertyController extends Controller {
    public function index(Request $request) {
        $query = Property::with(['primaryImage', 'images'])->active();
 
        if ($request->type) $query->where('type', $request->type);
        if ($request->listing_type) {
            if ($request->listing_type === 'rent') $query->forRent();
            if ($request->listing_type === 'sale') $query->forSale();
        }
        if ($request->city) $query->where('city', 'like', "%{$request->city}%");
        if ($request->area) $query->where('area', 'like', "%{$request->area}%");
        if ($request->grade) $query->where('grade', $request->grade);
        if ($request->min_area) $query->where('total_area', '>=', $request->min_area);
        if ($request->max_area) $query->where('total_area', '<=', $request->max_area);
        if ($request->search) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('title', 'like', "%$search%")
                  ->orWhere('location', 'like', "%$search%")
                  ->orWhere('area', 'like', "%$search%")
                  ->orWhere('city', 'like', "%$search%");
            });
        }
        if ($request->featured) $query->featured();
 
        $sortBy = $request->sort_by ?? 'created_at';
        $sortDir = $request->sort_dir ?? 'desc';
        $query->orderBy($sortBy, $sortDir);
 
        $properties = $query->paginate($request->per_page ?? 12);
        return response()->json($properties);
    }
 
    public function show(Request $request, $slug) {
        $property = Property::with(['images', 'floorPlans', 'addedBy'])
            ->active()->where('slug', $slug)->firstOrFail();
 
        // Track view
        PropertyView::create([
            'property_id' => $property->id,
            'ip_address' => $request->ip(),
            'user_id' => optional($request->user())->id,
        ]);
        $property->increment('views_count');
 
        // Check if favorited
        $isFavorited = false;
        if ($request->user()) {
            $isFavorited = Favorite::where('user_id', $request->user()->id)
                ->where('property_id', $property->id)->exists();
        }
 
        return response()->json(['property' => $property, 'is_favorited' => $isFavorited]);
    }
 
    public function featured() {
        $properties = Property::with(['primaryImage'])->active()->featured()
            ->orderBy('views_count', 'desc')->take(8)->get();
        return response()->json($properties);
    }
 
    public function similar($id) {
        $property = Property::findOrFail($id);
        $similar = Property::with(['primaryImage'])->active()
            ->where('id', '!=', $id)
            ->where(function($q) use ($property) {
                $q->where('type', $property->type)->orWhere('city', $property->city);
            })->take(4)->get();
        return response()->json($similar);
    }
 
    public function toggleFavorite(Request $request, $id) {
        $user = $request->user();
        $property = Property::findOrFail($id);
        $existing = Favorite::where('user_id', $user->id)->where('property_id', $id)->first();
        if ($existing) {
            $existing->delete();
            $property->decrement('favorites_count');
            return response()->json(['favorited' => false]);
        } else {
            Favorite::create(['user_id' => $user->id, 'property_id' => $id]);
            $property->increment('favorites_count');
            return response()->json(['favorited' => true]);
        }
    }
 
    public function submitEnquiry(Request $request, $id) {
        $validated = $request->validate([
            'salutation'           => 'nullable|string',
            'first_name'           => 'required|string',
            'last_name'            => 'required|string',
            'email'                => 'required|email',
            'phone'                => 'required|string',
            'company'              => 'nullable|string',
            'city'                 => 'nullable|string',
            'message'              => 'nullable|string',
            'intent'               => 'nullable|string',  // was enquiry_type
            'wants_communications' => 'boolean',
        ]);
        $property = Property::findOrFail($id);
        $enquiry = Enquiry::create([...$validated, 'property_id' => $id, 'status' => 'new']);
        $property->increment('enquiries_count');
        return response()->json(['message' => 'Enquiry submitted successfully', 'enquiry' => $enquiry], 201);
    }
 
    public function submitGeneralEnquiry(Request $request) {
        $validated = $request->validate([
            'salutation'           => 'nullable|string',
            'first_name'           => 'required|string',
            'last_name'            => 'required|string',
            'email'                => 'required|email',
            'phone'                => 'required|string',
            'company'              => 'nullable|string',
            'city'                 => 'nullable|string',
            'message'              => 'nullable|string',
            'intent'               => 'nullable|string',
            'wants_communications' => 'boolean',
        ]);
        $enquiry = Enquiry::create([...$validated, 'property_id' => null, 'status' => 'new']);
        return response()->json(['message' => 'Message sent successfully', 'enquiry' => $enquiry], 201);
    }
 
    public function locations() {
        $cities = Property::active()->distinct()->pluck('city');
        $areas = Property::active()->distinct()->pluck('area');
        return response()->json(['cities' => $cities, 'areas' => $areas]);
    }
}