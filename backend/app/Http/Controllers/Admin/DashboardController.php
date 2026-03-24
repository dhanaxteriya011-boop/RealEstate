<?php
// ============================================================
// FILE: app/Http/Controllers/Auth/AuthController.php
// ============================================================
namespace App\Http\Controllers\Admin;
use App\Http\Controllers\Controller;
use App\Models\{Property, User, Enquiry, Booking, PropertyView};
use Illuminate\Support\Facades\DB;
 
class DashboardController extends Controller {
    public function stats() {
        $stats = [
            'total_properties' => Property::count(),
            'active_properties' => Property::where('status', 'active')->count(),
            'total_users' => User::where('role', 'user')->count(),
            'total_enquiries' => Enquiry::count(),
            'pending_bookings' => Booking::where('status', 'pending')->count(),
            'total_views' => PropertyView::count(),
            'new_enquiries_today' => Enquiry::whereDate('created_at', today())->count(),
        ];
 
        $topViewed = Property::select('id','title','slug','views_count','favorites_count','enquiries_count')
            ->with('primaryImage')->orderBy('views_count', 'desc')->take(10)->get();
 
        $topFavorited = Property::select('id','title','slug','views_count','favorites_count')
            ->with('primaryImage')->orderBy('favorites_count', 'desc')->take(5)->get();
 
        $recentEnquiries = Enquiry::with('property')->latest()->take(10)->get();
 
        $viewsByDay = PropertyView::selectRaw('DATE(created_at) as date, COUNT(*) as count')
            ->where('created_at', '>=', now()->subDays(30))
            ->groupBy('date')->orderBy('date')->get();
 
        $propertiesByType = Property::selectRaw('type, COUNT(*) as count')
            ->groupBy('type')->get();
 
        return response()->json(compact('stats','topViewed','topFavorited','recentEnquiries','viewsByDay','propertiesByType'));
    }
}
 