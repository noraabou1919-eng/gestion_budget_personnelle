<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class BudgetController extends Controller
{
    private function validated(Request $request, ?int $ignoreId = null): array
    {
        $userId = $request->user()->id;

        return $request->validate([
            'category_id' => [
                'required',
                Rule::exists('categories', 'id')->where('user_id', $userId)->where('type', 'depense'),
                Rule::unique('budgets')
                    ->where('user_id', $userId)
                    ->where('month', $request->month)
                    ->where('year', $request->year)
                    ->ignore($ignoreId),
            ],
            'amount_limit' => 'required|numeric|min:1|max:99999999',
            'month' => 'required|integer|between:1,12',
            'year' => 'required|integer|between:2000,2100',
        ], [
            'category_id.unique' => 'Un budget existe déjà pour cette catégorie et ce mois.',
        ]);
    }

    private function withSpent($budget)
    {
        $budget->load('category');
        $budget->setAttribute('spent', $budget->spent());

        return $budget;
    }

    public function index(Request $request)
    {
        return $request->user()->budgets()
            ->with('category')
            ->orderByDesc('year')->orderByDesc('month')
            ->get()
            ->map(fn ($b) => $this->withSpent($b));
    }

    public function store(Request $request)
    {
        $budget = $request->user()->budgets()->create($this->validated($request));

        return response()->json($this->withSpent($budget), 201);
    }

    public function show(Request $request, string $id)
    {
        return $this->withSpent($request->user()->budgets()->findOrFail($id));
    }

    public function update(Request $request, string $id)
    {
        $budget = $request->user()->budgets()->findOrFail($id);
        $budget->update($this->validated($request, $budget->id));

        return $this->withSpent($budget);
    }

    public function destroy(Request $request, string $id)
    {
        $request->user()->budgets()->findOrFail($id)->delete();

        return response()->noContent();
    }
}
