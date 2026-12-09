<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderItem extends Model
{
    protected $fillable = [
        'order_id',
        'product_id',
        'product_name',
        'category',
        'price',
        'quantity',
        'image_url',
    ];

    protected $casts = [
        'price' => 'integer',
        'quantity' => 'integer',
    ];

    // Relationship
    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    // Relationship
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}