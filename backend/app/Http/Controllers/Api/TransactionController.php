<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class TransactionController extends Controller
{
    private function validated(Request $request): array
    {
        $data = $request->validate([
            'category_id' => [
                'required',
                Rule::exists('categories', 'id')->where('user_id', $request->user()->id),
            ],
            'amount' => 'required|numeric|min:0.01|max:99999999',
            'type' => 'required|in:revenu,depense',
            'date' => 'required|date',
            'description' => 'nullable|string|max:255',
        ]);

        // Le type de la transaction doit correspondre au type de la catégorie
        $category = $request->user()->categories()->find($data['category_id']);
        if ($category->type !== $data['type']) {
            throw ValidationException::withMessages([
                'category_id' => 'La catégorie ne correspond pas au type choisi.',
            ]);
        }

        return $data;
    }

    public function index(Request $request)
    {
        $query = $request->user()->transactions()->with('category');

        if ($request->filled('search')) {
            $query->where('description', 'like', '%' . $request->search . '%');
        }
        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }
        if ($request->filled('category_id')) {
            $query->where('category_id', $request->category_id);
        }
        if ($request->filled('date_from')) {
            $query->whereDate('date', '>=', $request->date_from);
        }
        if ($request->filled('date_to')) {
            $query->whereDate('date', '<=', $request->date_to);
        }

        return $query->orderByDesc('date')->orderByDesc('id')->paginate(10);
    }

    public function store(Request $request)
    {
        $transaction = $request->user()->transactions()->create($this->validated($request));

        return response()->json($transaction->load('category'), 201);
    }

    public function show(Request $request, string $id)
    {
        return $request->user()->transactions()->with('category')->findOrFail($id);
    }

    public function update(Request $request, string $id)
    {
        $transaction = $request->user()->transactions()->findOrFail($id);
        $transaction->update($this->validated($request));

        return $transaction->load('category');
    }

    public function destroy(Request $request, string $id)
    {
        $request->user()->transactions()->findOrFail($id)->delete();

        return response()->noContent();
    }
}
