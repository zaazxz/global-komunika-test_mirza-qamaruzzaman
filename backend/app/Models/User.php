<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Str;
use PHPOpenSourceSaver\JWTAuth\Contracts\JWTSubject;

class User extends Authenticatable implements JWTSubject
{
    use Notifiable;

    // Fillable
    protected $fillable = [
        'name',
        'email',
        'password',
    ];

    // Hidden
    protected $hidden = [
        'password',
        'remember_token',
    ];

    // Cast password hashed
    protected function casts(): array
    {
        return [
            'password' => 'hashed',
        ];
    }

    // JWT
    public function getJWTIdentifier(): mixed
    {
        return $this->getKey();
    }

    public function getJWTCustomClaims(): array
    {
        return [
            'role' => 'admin',
        ];
    }

    // Get initial name
    public function getInitialsAttribute(): string
    {
        return Str::of($this->name)
            ->trim()
            ->explode(' ')
            ->filter()
            ->take(2)
            ->map(fn (string $part) => Str::upper(Str::substr($part, 0, 1)))
            ->implode('');
    }
}
