<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class AdminProductController extends Controller
{
    public function index(Request $request)
    {
        $perPage = (int) $request->query('per_page', 6);
        $query = Product::query();

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('name', 'like', "%{$s}%")
                    ->orWhere('category', 'like', "%{$s}%");
            });
        }

        $paginator = $query->orderByDesc('id')->paginate($perPage);

        return response()->json([
            'data' => $paginator->items(),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
            'stats' => [
                'total_products' => Product::count(),
                'low_stock' => Product::where('stock', '>', 0)->where('stock', '<=', 3)->count(),
                'out_of_stock' => Product::where('stock', '<=', 0)->count(),
            ],
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string',
            'category' => 'required|string',
            'price' => 'required|integer|min:1',
            'stock' => 'required|integer|min:0',
            'short_description' => 'nullable|string',
            'description' => 'nullable|string',
            'image' => 'nullable|image|max:2048',
            'image_url' => 'nullable|url',
        ]);

        if ($request->hasFile('image')) {
            $data['image_path'] = $request->file('image')->store('products', 'public');
        } elseif ($request->filled('image_url')) {
            $data['image_path'] = $request->input('image_url');
        }
        unset($data['image'], $data['image_url']);

        $data['short_description'] = $data['short_description'] ?? 'Produk pilihan berkualitas.';
        $data['description'] = $data['description'] ?? $data['short_description'];

        $product = Product::create($data);

        return response()->json(['data' => $product], 201);
    }

    public function update(Request $request, $id)
    {
        $product = Product::find($id);
        if (! $product) {
            return response()->json(['message' => 'Produk tidak ditemukan.'], 404);
        }

        $data = $request->validate([
            'name' => 'required|string',
            'category' => 'required|string',
            'price' => 'required|integer|min:1',
            'stock' => 'required|integer|min:0',
            'short_description' => 'nullable|string',
            'description' => 'nullable|string',
            'image' => 'nullable|image|max:2048',
            'image_url' => 'nullable|url',
        ]);

        if ($request->hasFile('image')) {
            if ($product->image_path && ! str_starts_with($product->image_path, 'http')) {
                Storage::disk('public')->delete($product->image_path);
            }
            $data['image_path'] = $request->file('image')->store('products', 'public');
        } elseif ($request->filled('image_url')) {
            if ($product->image_path && ! str_starts_with($product->image_path, 'http')) {
                Storage::disk('public')->delete($product->image_path);
            }
            $data['image_path'] = $request->input('image_url');
        }
        unset($data['image'], $data['image_url']);

        $data['short_description'] = $data['short_description'] ?? $product->short_description;
        $data['description'] = $data['description'] ?? $data['short_description'];

        $product->update($data);

        return response()->json(['data' => $product->fresh()]);
    }

    public function destroy($id)
    {
        $product = Product::find($id);
        if (! $product) {
            return response()->json(['message' => 'Produk tidak ditemukan.'], 404);
        }

        if ($product->image_path && ! str_starts_with($product->image_path, 'http')) {
            Storage::disk('public')->delete($product->image_path);
        }

        $product->delete();

        return response()->json(['message' => 'Produk dihapus']);
    }
}