<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Property;
use App\Models\PropertyImage;
use App\Models\FloorPlan;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class AdminPropertyController extends Controller
{
    public function index(Request $request)
    {
        $query = Property::with(['primaryImage', 'images']);

        if ($request->status && $request->status !== '') {
            $query->where('status', $request->status);
        }
        if ($request->search) {
            $query->where('title', 'like', "%{$request->search}%");
        }

        return response()->json($query->latest()->paginate(20));
    }

    public function show($id)
    {
        $property = Property::with(['images', 'floorPlans'])->findOrFail($id);
        return response()->json(['data' => $property]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            // Basic Info
            'title'            => 'required|string|max:255',
            'description'      => 'nullable|string',
            'type'             => 'required|in:office,commercial,retail,industrial,residential,land,coworking,warehouse',
            'listing_type'     => 'required|in:rent,sale,both,lease',
            'grade'            => 'nullable|in:A,A+,B,B+,C',
            'status'           => 'nullable|string',
            'price'            => 'nullable|numeric',
            'price_unit'       => 'nullable|string',
            'price_on_request' => 'nullable|boolean',
            'is_featured'      => 'nullable|boolean',

            // Location — frontend form uses 'location' (not 'address')
            'location'         => 'required|string',
            'area'             => 'nullable|string',
            'city'             => 'required|string',
            'state'            => 'nullable|string',
            'pincode'          => 'nullable|string',
            'latitude'         => 'nullable|numeric',
            'longitude'        => 'nullable|numeric',

            // Details
            'total_area'       => 'nullable|integer',
            'available_area'   => 'nullable|integer',
            'floors'           => 'nullable|string',
            'total_storeys'    => 'nullable|integer',
            'year_built'       => 'nullable|integer',
            'airport_distance' => 'nullable|string',

            // Frontend sends 'parking_info' directly (not 'parking')
            'parking_info'     => 'nullable|string',
            'transport_info'   => 'nullable|string',
            'food_court'       => 'nullable|string',
            'nearby_hotels'    => 'nullable|string',
            'nearby_restaurants' => 'nullable|string',

            // Amenities — frontend sends as amenities[0], amenities[1], etc.
            // PHP receives this as an array automatically
            'amenities'        => 'nullable|array',
            'amenities.*'      => 'string',

            // Contact
            'contact_name'     => 'nullable|string',
            'contact_phone'    => 'nullable|string',
            'contact_email'    => 'nullable|email',

            // Files
            'images'           => 'nullable|array',
            'images.*'         => 'file|image|max:10240',
            'floor_plans'      => 'nullable|array',
            'floor_plans.*'    => 'file|max:20480',
        ]);

        // Set server-side fields
        $validated['user_id']      = $request->user()->id;
        $validated['property_id']  = 'IND-P-' . strtoupper(Str::random(6));
        $validated['last_updated'] = now()->toDateString();
        $validated['status']       = $validated['status'] ?? 'active';

        // amenities is already an array from the validated data;
        // the Property model casts it as 'array' so just pass it through.
        // If empty/null, default to empty array.
        $validated['amenities'] = $validated['amenities'] ?? [];

        // Remove file keys before creating the model
        unset($validated['images'], $validated['floor_plans']);

        $property = Property::create($validated);

        // Handle property images
        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $index => $image) {
                $path = $image->store('properties/' . $property->id, 'public');
                PropertyImage::create([
                    'property_id' => $property->id,
                    'image_path'  => $path,
                    'is_primary'  => $index === 0,
                    'sort_order'  => $index,
                ]);
            }
        }

        // Handle floor plans
        if ($request->hasFile('floor_plans')) {
            foreach ($request->file('floor_plans') as $index => $fp) {
                $path = $fp->store('floor_plans/' . $property->id, 'public');
                FloorPlan::create([
                    'property_id' => $property->id,
                    'file_path'   => $path,
                    'title'       => 'Floor Plan ' . ($index + 1),
                ]);
            }
        }

        return response()->json([
            'property' => $property->load(['images', 'floorPlans']),
            'message'  => 'Property created successfully!',
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $property = Property::findOrFail($id);

        $validated = $request->validate([
            'title'            => 'sometimes|string|max:255',
            'description'      => 'nullable|string',
            'type'             => 'sometimes|in:office,commercial,retail,industrial,residential,land,coworking,warehouse',
            'listing_type'     => 'sometimes|in:rent,sale,both,lease',
            'grade'            => 'nullable|in:A,A+,B,B+,C',
            'status'           => 'nullable|string',
            'price'            => 'nullable|numeric',
            'price_unit'       => 'nullable|string',
            'price_on_request' => 'nullable|boolean',
            'is_featured'      => 'nullable|boolean',

            'location'         => 'sometimes|string',
            'area'             => 'nullable|string',
            'city'             => 'sometimes|string',
            'state'            => 'nullable|string',
            'pincode'          => 'nullable|string',
            'latitude'         => 'nullable|numeric',
            'longitude'        => 'nullable|numeric',

            'total_area'       => 'nullable|integer',
            'available_area'   => 'nullable|integer',
            'floors'           => 'nullable|string',
            'total_storeys'    => 'nullable|integer',
            'year_built'       => 'nullable|integer',
            'airport_distance' => 'nullable|string',
            'parking_info'     => 'nullable|string',
            'transport_info'   => 'nullable|string',
            'food_court'       => 'nullable|string',
            'nearby_hotels'    => 'nullable|string',
            'nearby_restaurants' => 'nullable|string',

            'amenities'        => 'nullable|array',
            'amenities.*'      => 'string',

            'contact_name'     => 'nullable|string',
            'contact_phone'    => 'nullable|string',
            'contact_email'    => 'nullable|email',

            'images'           => 'nullable|array',
            'images.*'         => 'file|image|max:10240',
            'floor_plans'      => 'nullable|array',
            'floor_plans.*'    => 'file|max:20480',
        ]);

        $validated['last_updated'] = now()->toDateString();

        // Remove file keys before updating the model
        unset($validated['images'], $validated['floor_plans']);

        $property->update($validated);

        // Add new images
        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $index => $image) {
                $path = $image->store('properties/' . $property->id, 'public');
                PropertyImage::create([
                    'property_id' => $property->id,
                    'image_path'  => $path,
                    'is_primary'  => false,
                    'sort_order'  => $property->images()->count() + $index,
                ]);
            }
        }

        // Add new floor plans
        if ($request->hasFile('floor_plans')) {
            foreach ($request->file('floor_plans') as $index => $fp) {
                $path = $fp->store('floor_plans/' . $property->id, 'public');
                FloorPlan::create([
                    'property_id' => $property->id,
                    'file_path'   => $path,
                    'title'       => 'Floor Plan ' . ($index + 1),
                ]);
            }
        }

        return response()->json([
            'property' => $property->fresh()->load(['images', 'floorPlans']),
            'message'  => 'Property updated successfully!',
        ]);
    }

    public function destroy($id)
    {
        $property = Property::findOrFail($id);
        foreach ($property->images as $image) {
            Storage::disk('public')->delete($image->image_path);
        }
        $property->delete();
        return response()->json(['message' => 'Property deleted']);
    }

    public function restore($id)
    {
        Property::withTrashed()->findOrFail($id)->restore();
        return response()->json(['message' => 'Property restored']);
    }

    public function deleteImage($id)
    {
        $image = PropertyImage::findOrFail($id);
        Storage::disk('public')->delete($image->image_path);
        $image->delete();
        return response()->json(['message' => 'Image deleted']);
    }

    public function setPrimaryImage(Request $request, $propertyId)
    {
        $request->validate(['image_id' => 'required|exists:property_images,id']);
        PropertyImage::where('property_id', $propertyId)->update(['is_primary' => false]);
        PropertyImage::where('id', $request->image_id)->update(['is_primary' => true]);
        return response()->json(['message' => 'Primary image set']);
    }
}