<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'phone' => [
                'required',
                'string',
                function ($attribute, $value, $fail) {
                    $digits = preg_replace('/\D/', '', (string) $value);
                    if (strlen((string) $digits) < 10) {
                        $fail('Nomor telepon minimal 10 digit.');
                    }
                },
            ],
            'address' => 'required|string',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|integer|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
        ], [
            'name.required' => 'Kolom ini wajib diisi.',
            'phone.required' => 'Kolom ini wajib diisi.',
            'address.required' => 'Kolom ini wajib diisi.',
        ]);

        try {
            $order = DB::transaction(function () use ($data) {
                $grouped = [];
                foreach ($data['items'] as $item) {
                    $pid = (int) $item['product_id'];
                    $qty = (int) $item['quantity'];
                    $grouped[$pid] = ($grouped[$pid] ?? 0) + $qty;
                }

                $products = Product::whereIn('id', array_keys($grouped))
                    ->lockForUpdate()
                    ->get()
                    ->keyBy('id');

                $total = 0;
                $itemsPayload = [];

                foreach ($grouped as $pid => $qty) {
                    $product = $products->get($pid);
                    if (! $product || $product->stock < $qty) {
                        throw new \RuntimeException('STOK_HABIS');
                    }

                    $product->decrement('stock', $qty);
                    $total += (int) $product->price * $qty;

                    $itemsPayload[] = [
                        'product_id' => $product->id,
                        'product_name' => $product->name,
                        'category' => $product->category,
                        'price' => (int) $product->price,
                        'quantity' => $qty,
                        'image_url' => $product->image_url,
                    ];
                }

                $order = Order::create([
                    'order_code' => $this->generateOrderCode(),
                    'customer_name' => trim($data['name']),
                    'customer_phone' => trim($data['phone']),
                    'customer_address' => trim($data['address']),
                    'total' => $total,
                    'status' => 'Dikonfirmasi',
                ]);

                $order->items()->createMany($itemsPayload);

                return $order->load('items');
            });
        } catch (\RuntimeException $e) {
            if ($e->getMessage() === 'STOK_HABIS') {
                return response()->json([
                    'message' => 'Stok tidak mencukupi',
                ], 422);
            }
            throw $e;
        }

        return response()->json([
            'data' => $this->formatOrder($order),
        ], 201);
    }

    public function show($orderCode)
    {
        $decoded = urldecode((string) $orderCode);
        $withHash = str_starts_with($decoded, '#') ? $decoded : '#' . $decoded;

        $order = Order::with('items')
            ->where('order_code', $decoded)
            ->orWhere('order_code', $withHash)
            ->first();

        if (! $order) {
            return response()->json(['message' => 'Pesanan tidak ditemukan.'], 404);
        }

        return response()->json([
            'data' => $this->formatOrder($order),
        ]);
    }

    private function generateOrderCode(): string
    {
        $prefix = '#MS-' . now()->format('Ymd') . '-';
        $last = Order::where('order_code', 'like', $prefix . '%')
            ->lockForUpdate()
            ->orderByDesc('id')
            ->first();

        $next = 1;
        if ($last && preg_match('/-(\d+)$/', $last->order_code, $m)) {
            $next = ((int) $m[1]) + 1;
        }

        return $prefix . str_pad((string) $next, 3, '0', STR_PAD_LEFT);
    }

    private function formatOrder(Order $order): array
    {
        return [
            'id' => $order->order_code,
            'order_code' => $order->order_code,
            'customer_name' => $order->customer_name,
            'customer_phone' => $order->customer_phone,
            'customer_address' => $order->customer_address,
            'total' => (int) $order->total,
            'status' => $order->status,
            'date_label' => $order->created_at?->locale('id')->translatedFormat('d M Y'),
            'items' => $order->items->map(fn ($i) => [
                'product_id' => $i->product_id,
                'name' => $i->product_name,
                'category' => $i->category,
                'price' => (int) $i->price,
                'quantity' => (int) $i->quantity,
                'image_url' => $i->image_url,
            ])->values(),
        ];
    }
}