<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Product extends Model
{
    // Fillable
    protected $fillable = [
        'name',
        'category',
        'price',
        'stock',
        'short_description',
        'description',
        'image_path',
    ];

    // Casts
    protected $casts = [
        'price' => 'integer',
        'stock' => 'integer',
    ];

    // Append
    protected $appends = [
        'image_url',
    ];

    // Image URL
    public function getImageUrlAttribute(): ?string
    {
        if (! $this->image_path) {
            return null;
        }

        if (str_starts_with($this->image_path, 'http')) {
            return $this->image_path;
        }

        return url(Storage::url($this->image_path));
    }
}