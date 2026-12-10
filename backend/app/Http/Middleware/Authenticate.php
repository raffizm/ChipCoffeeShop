<?php

namespace App\Http\Middleware;

use Illuminate\Auth\Middleware\Authenticate as Middleware;

class Authenticate extends Middleware
{
    protected function redirectTo($request): ?string
    {
        // API tidak menggunakan redirect ke halaman login.
        if ($request->is('api/*')) {
            return null;
        }

        return parent::redirectTo($request);
    }
}