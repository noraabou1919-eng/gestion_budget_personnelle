<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    private function rules(): array
    {
        return [
            'name' => 'required|string|max:100',
            'type' => 'required|in:revenu,depense',
        ];
    }

    public function index(Request $request)
    {
        return $request->user()->categories()->orderBy('name')->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate($this->rules());

        return response()->json($request->user()->categories()->create($data), 201);
    }

    public function show(Request $request, string $id)
    {
        return $request->user()->categories()->findOrFail($id);
    }

    public function update(Request $request, string $id)
    {
        $category = $request->user()->categories()->findOrFail($id);
        $category->update($request->validate($this->rules()));

        return $category;
    }

    public function destroy(Request $request, string $id)
    {
        $category = $request->user()->categories()->findOrFail($id);

        if ($category->transactions()->exists()) {
            return response()->json(['message' => 'Cette catégorie contient des transactions.'], 422);
        }

        $category->delete();

        return response()->noContent();
    }
}
