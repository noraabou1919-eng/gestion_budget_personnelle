<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Dompdf\Dompdf;
use Illuminate\Http\Request;

class ExportController extends Controller
{
    private const MOIS = [
        'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
        'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
    ];

    public function pdf(Request $request)
    {
        $data = $request->validate([
            'month' => 'nullable|integer|between:1,12',
            'year' => 'nullable|integer|between:2000,2100',
        ]);

        $user = $request->user();
        $month = $data['month'] ?? null;
        $year = $data['year'] ?? null;

        $query = $user->transactions()->with('category')->orderBy('date')->orderBy('id');
        if ($month && $year) {
            $query->whereYear('date', $year)->whereMonth('date', $month);
        }
        $transactions = $query->get();

        $title = ($month && $year) ? 'Rapport de ' . self::MOIS[$month - 1] . ' ' . $year : 'Rapport global';
        $money = fn ($n) => number_format((float) $n, 2, '.', ' ') . ' DH';

        $revenus = (float) $transactions->where('type', 'revenu')->sum('amount');
        $depenses = (float) $transactions->where('type', 'depense')->sum('amount');

        $groupTable = function (string $type) use ($transactions, $money) {
            $groups = $transactions->where('type', $type)
                ->groupBy(fn ($t) => $t->category->name ?? '—')
                ->map(fn ($g) => (float) $g->sum('amount'))
                ->sortDesc();
            $total = (float) $groups->sum();

            if ($groups->isEmpty()) {
                return '<p class="muted">Aucune opération.</p>';
            }

            $rows = '';
            foreach ($groups as $name => $sum) {
                $rows .= sprintf(
                    '<tr><td>%s</td><td class="r">%s</td><td class="r">%d %%</td></tr>',
                    e($name), $money($sum), $total > 0 ? round($sum / $total * 100) : 0
                );
            }

            return '<table><thead><tr><th>Catégorie</th><th class="r">Total</th><th class="r">Part</th></tr></thead><tbody>'
                . $rows . '</tbody></table>';
        };

        $detail = '';
        foreach ($transactions as $t) {
            $detail .= sprintf(
                '<tr><td>%s</td><td>%s</td><td>%s</td><td>%s</td><td class="r %s">%s</td></tr>',
                e($t->date->format('d/m/Y')),
                e($t->description ?? ''),
                e($t->category->name ?? ''),
                $t->type === 'revenu' ? 'Revenu' : 'Dépense',
                $t->type === 'revenu' ? 'pos' : 'neg',
                $money($t->amount)
            );
        }
        if ($detail === '') {
            $detail = '<tr><td colspan="5" class="muted">Aucune transaction.</td></tr>';
        }

        $html = '<html><head><meta charset="UTF-8"><style>
            body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #17302a; }
            .head { background: #0F3D2E; color: #fff; padding: 18px 22px; border-radius: 8px; }
            .head h1 { font-size: 20px; margin: 0 0 4px 0; }
            .head p { margin: 0; color: #A8D5BA; }
            h2 { font-size: 14px; color: #166534; margin: 22px 0 8px 0; border-bottom: 2px solid #A8D5BA; padding-bottom: 4px; }
            table { width: 100%; border-collapse: collapse; }
            th { background: #E6F2EA; color: #0F3D2E; text-align: left; padding: 7px; font-size: 10px; }
            td { padding: 7px; border-bottom: 1px solid #e3eee7; }
            .r { text-align: right; } .pos { color: #166534; font-weight: bold; } .neg { color: #b42318; font-weight: bold; }
            .muted { color: #6b8279; }
            .box { width: 100%; margin-top: 14px; } .box td { border: none; padding: 0 6px 0 0; }
            .card { background: #F9FCF8; border: 1px solid #d3e6da; border-radius: 8px; padding: 12px; }
            .card small { color: #6b8279; text-transform: uppercase; font-size: 9px; }
            .card b { display: block; font-size: 16px; margin-top: 3px; }
        </style></head><body>'
            . '<div class="head"><h1>' . e($title) . '</h1><p>' . e($user->name) . ' — généré le ' . date('d/m/Y') . '</p></div>'
            . '<table class="box"><tr>'
            . '<td><div class="card"><small>Revenus</small><b class="pos">' . $money($revenus) . '</b></div></td>'
            . '<td><div class="card"><small>Dépenses</small><b class="neg">' . $money($depenses) . '</b></div></td>'
            . '<td><div class="card"><small>Solde</small><b>' . $money($revenus - $depenses) . '</b></div></td>'
            . '<td><div class="card"><small>Transactions</small><b>' . $transactions->count() . '</b></div></td>'
            . '</tr></table>'
            . '<h2>Dépenses par catégorie</h2>' . $groupTable('depense')
            . '<h2>Revenus par catégorie</h2>' . $groupTable('revenu')
            . '<h2>Détail des transactions</h2>'
            . '<table><thead><tr><th>Date</th><th>Description</th><th>Catégorie</th><th>Type</th><th class="r">Montant</th></tr></thead><tbody>'
            . $detail . '</tbody></table>'
            . '</body></html>';

        $dompdf = new Dompdf();
        $dompdf->loadHtml($html, 'UTF-8');
        $dompdf->setPaper('A4', 'portrait');
        $dompdf->render();

        $filename = ($month && $year) ? sprintf('rapport-%d-%02d.pdf', $year, $month) : 'rapport-budget.pdf';

        return response($dompdf->output(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
        ]);
    }
}
