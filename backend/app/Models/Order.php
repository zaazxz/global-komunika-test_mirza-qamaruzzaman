<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    public const STATUSES = [
        'Dikonfirmasi',
        'Diproses',
        'Dikirim',
        'Dibatalkan',
    ];

    protected $fillable = [
        'order_code',
        'customer_name',
        'customer_phone',
        'customer_address',
        'total',
        'status',
    ];

    protected $casts = [
        'total' => 'integer',
    ];

    // Relationship
    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }
}