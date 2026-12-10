<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class OptionalSanctumAuth
{
    public function handle(
        Request $request,
        Closure $next
    ): Response {
        Auth::shouldUse('sanctum');

        // Jika token dikirim tetapi tidak valid,
        // request harus ditolak.
        if (
            $request->bearerToken() &&
            ! Auth::guard('sanctum')->check()
        ) {
            return response()->json([
                'message' => 'Unauthenticated.',
            ], 401);
        }

        return $next($request);
    }
}