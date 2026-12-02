<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $revenus = (float) $user->transactions()->where('type', 'revenu')->sum('amount');
        $depenses = (float) $user->transactions()->where('type', 'depense')->sum('amount');

        // Revenus / dépenses par mois (6 derniers mois avec données)
        $rows = $user->transactions()
            ->select(
                DB::raw("DATE_FORMAT(date, '%Y-%m') as month"),
                DB::raw("SUM(CASE WHEN type = 'revenu' THEN amount ELSE 0 END) as revenus"),
                DB::raw("SUM(CASE WHEN type = 'depense' THEN amount ELSE 0 END) as depenses")
            )
            ->groupBy('month')
            ->orderByDesc('month')
            ->limit(6)
            ->get()
            ->reverse()
            ->values()
            ->map(fn ($r) => [
                'month' => $r->month,
                'revenus' => (float) $r->revenus,
                'depenses' => (float) $r->depenses,
            ]);

        // Dépenses par catégorie
        $byCategory = $user->transactions()
            ->where('transactions.type', 'depense')
            ->join('categories', 'categories.id', '=', 'transactions.category_id')
            ->select('categories.name', DB::raw('SUM(transactions.amount) as total'))
            ->groupBy('categories.name')
            ->get()
            ->map(fn ($r) => ['name' => $r->name, 'total' => (float) $r->total])
            ->values();

        // Notifications : budgets dépassés
        $alerts = [];
        foreach ($user->budgets()->with('category')->get() as $budget) {
            $spent = $budget->spent();
            if ($spent > (float) $budget->amount_limit) {
                $alerts[] = sprintf(
                    'Budget dépassé pour « %s » (%02d/%d) : %.2f DH dépensés sur %.2f DH.',
                    $budget->category->name, $budget->month, $budget->year,
                    $spent, (float) $budget->amount_limit
                );
            }
        }

        return [
            'total_revenus' => $revenus,
            'total_depenses' => $depenses,
            'solde' => $revenus - $depenses,
            'monthly' => $rows,
            'by_category' => $byCategory,
            'alerts' => $alerts,
        ];
    }
}
