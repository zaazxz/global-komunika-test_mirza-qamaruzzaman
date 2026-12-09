<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use PHPOpenSourceSaver\JWTAuth\Facades\JWTAuth;

class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        // Getting user
        $user = User::where('email', $credentials['email'])->first();

        // Check credential
        if (! $user || ! Hash::check($credentials['password'], $user->password)) {
            return response()->json([
                'message' => 'Email atau kata sandi tidak valid.',
            ], 401);
        }

        // Generate token
        $token = JWTAuth::fromUser($user);

        // Return response
        return response()->json([
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'initials' => $user->initials,
            ],
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        // Get Logged In User
        $user = auth('api')->user();

        return response()->json([
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'initials' => $user->initials,
        ]);
    }

    public function logout(): JsonResponse
    {
        // Invalidate Token
        JWTAuth::invalidate(JWTAuth::getToken());

        return response()->json([
            'message' => 'Berhasil keluar.',
        ]);
    }
}