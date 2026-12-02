<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StatisticsController extends Controller
{
    public function index(Request $request)
    {
        $data = $request->validate([
            'month' => 'nullable|integer|between:1,12',
            'year' => 'nullable|integer|between:2000,2100',
        ]);

        $month = (int) ($data['month'] ?? now()->month);
        $year = (int) ($data['year'] ?? now()->year);
        $user = $request->user();

        // Transactions du mois choisi
        $inMonth = fn () => $user->transactions()
            ->whereYear('transactions.date', $year)
            ->whereMonth('transactions.date', $month);

        $revenus = (float) $inMonth()->where('transactions.type', 'revenu')->sum('transactions.amount');
        $depenses = (float) $inMonth()->where('transactions.type', 'depense')->sum('transactions.amount');
        $count = $inMonth()->count();

        // Total par catégorie (pour un type donné)
        $byCategory = function (string $type) use ($inMonth) {
            $rows = $inMonth()
                ->where('transactions.type', $type)
                ->join('categories', 'categories.id', '=', 'transactions.category_id')
                ->select(
                    'categories.name',
                    DB::raw('SUM(transactions.amount) as total'),
                    DB::raw('COUNT(*) as count')
                )
                ->groupBy('categories.name')
                ->orderByDesc('total')
                ->get();

            $sum = (float) $rows->sum('total');

            return $rows->map(fn ($r) => [
                'name' => $r->name,
                'total' => (float) $r->total,
                'count' => (int) $r->count,
                'percent' => $sum > 0 ? (int) round(((float) $r->total / $sum) * 100) : 0,
            ])->values();
        };

        // Évolution jour par jour
        $dailyRows = $inMonth()
            ->select(
                DB::raw('DAY(transactions.date) as day'),
                DB::raw("SUM(CASE WHEN transactions.type = 'revenu' THEN transactions.amount ELSE 0 END) as revenus"),
                DB::raw("SUM(CASE WHEN transactions.type = 'depense' THEN transactions.amount ELSE 0 END) as depenses")
            )
            ->groupBy('day')
            ->get()
            ->keyBy('day');

        $daysInMonth = Carbon::create($year, $month, 1)->daysInMonth;
        $daily = [];
        for ($d = 1; $d <= $daysInMonth; $d++) {
            $r = $dailyRows->get($d);
            $daily[] = [
                'day' => $d,
                'revenus' => (float) ($r->revenus ?? 0),
                'depenses' => (float) ($r->depenses ?? 0),
            ];
        }

        // Dépenses du mois précédent (pour la comparaison)
        $prev = Carbon::create($year, $month, 1)->subMonth();
        $prevDepenses = (float) $user->transactions()
            ->where('type', 'depense')
            ->whereYear('date', $prev->year)
            ->whereMonth('date', $prev->month)
            ->sum('amount');

        // Budgets du mois
        $budgets = $user->budgets()->with('category')
            ->where('month', $month)->where('year', $year)->get()
            ->map(function ($b) {
                $spent = $b->spent();
                $limit = (float) $b->amount_limit;

                return [
                    'id' => $b->id,
                    'category' => $b->category->name,
                    'limit' => $limit,
                    'spent' => $spent,
                    'percent' => $limit > 0 ? (int) round(($spent / $limit) * 100) : 0,
                ];
            })->values();

        // Dernières transactions du mois (affichées dans le tableau de bord)
        $recent = $inMonth()->with('category')
            ->orderByDesc('transactions.date')->orderByDesc('transactions.id')
            ->limit(5)->get();

        return [
            'recent_transactions' => $recent,
            'alerts' => NotificationController::alertsFor($user),
            'month' => $month,
            'year' => $year,
            'total_revenus' => $revenus,
            'total_depenses' => $depenses,
            'solde' => $revenus - $depenses,
            'count' => $count,
            'depenses_prev' => $prevDepenses,
            'expenses_by_category' => $byCategory('depense'),
            'income_by_category' => $byCategory('revenu'),
            'daily' => $daily,
            'budgets' => $budgets,
        ];
    }
}
