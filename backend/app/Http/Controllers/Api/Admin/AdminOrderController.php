<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AdminOrderController extends Controller
{
    public function index(Request $request)
    {
        $perPage = (int) $request->query('per_page', 6);
        $query = Order::with('items');

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('order_code', 'like', "%{$s}%")
                    ->orWhere('customer_name', 'like', "%{$s}%");
            });
        }

        $paginator = $query->orderByDesc('created_at')->orderByDesc('id')->paginate($perPage);

        $rows = collect($paginator->items())->map(fn (Order $o) => [
            'id' => $o->id,
            'order_code' => $o->order_code,
            'customer_name' => $o->customer_name,
            'customer_phone' => $o->customer_phone,
            'customer_address' => $o->customer_address,
            'total' => (int) $o->total,
            'status' => $o->status,
            'date_label' => $o->created_at?->locale('id')->translatedFormat('d M Y'),
            'items' => $o->items,
        ])->values();

        return response()->json([
            'data' => $rows,
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
            'stats' => [
                'total_orders' => Order::count(),
                'processing' => Order::where('status', 'Diproses')->count(),
                'confirmed' => Order::where('status', 'Dikonfirmasi')->count(),
            ],
        ]);
    }

    public function show($id)
    {
        $decoded = urldecode((string) $id);
        $withHash = str_starts_with($decoded, '#') ? $decoded : '#' . $decoded;

        $order = Order::with('items')
            ->where('id', $id)
            ->orWhere('order_code', $decoded)
            ->orWhere('order_code', $withHash)
            ->first();

        if (! $order) {
            return response()->json(['message' => 'Pesanan tidak ditemukan.'], 404);
        }

        return response()->json([
            'data' => [
                'id' => $order->id,
                'order_code' => $order->order_code,
                'customer_name' => $order->customer_name,
                'customer_phone' => $order->customer_phone,
                'customer_address' => $order->customer_address,
                'total' => (int) $order->total,
                'status' => $order->status,
                'date_label' => $order->created_at?->locale('id')->translatedFormat('d M Y'),
                'items' => $order->items,
            ],
        ]);
    }

    public function updateStatus(Request $request, $id)
    {
        $order = Order::with('items')->find($id);
        if (! $order) {
            return response()->json(['message' => 'Pesanan tidak ditemukan.'], 404);
        }

        $data = $request->validate([
            'status' => ['required', Rule::in(Order::STATUSES)],
        ]);

        $order->update(['status' => $data['status']]);

        return response()->json([
            'data' => [
                'id' => $order->id,
                'order_code' => $order->order_code,
                'customer_name' => $order->customer_name,
                'customer_phone' => $order->customer_phone,
                'customer_address' => $order->customer_address,
                'total' => (int) $order->total,
                'status' => $order->status,
                'date_label' => $order->created_at?->locale('id')->translatedFormat('d M Y'),
                'items' => $order->items,
            ],
        ]);
    }
}