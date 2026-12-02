<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        return self::alertsFor($request->user());
    }

    // Alertes sur les budgets du mois en cours
    public static function alertsFor($user): array
    {
        $now = now();
        $items = [];

        $budgets = $user->budgets()->with('category')
            ->where('month', $now->month)->where('year', $now->year)->get();

        foreach ($budgets as $b) {
            $limit = (float) $b->amount_limit;
            if ($limit <= 0) {
                continue;
            }
            $spent = $b->spent();

            if ($spent > $limit) {
                $items[] = [
                    'level' => 'danger',
                    'message' => sprintf(
                        'Budget dépassé pour « %s » : %.2f DH dépensés sur %.2f DH.',
                        $b->category->name, $spent, $limit
                    ),
                ];
            } elseif ($spent >= 0.8 * $limit) {
                $items[] = [
                    'level' => 'warning',
                    'message' => sprintf(
                        'Attention : %d %% du budget « %s » est déjà utilisé (%.2f / %.2f DH).',
                        round(($spent / $limit) * 100), $b->category->name, $spent, $limit
                    ),
                ];
            }
        }

        return $items;
    }
}
