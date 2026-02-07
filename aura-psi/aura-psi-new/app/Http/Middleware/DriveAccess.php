<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{Auth, Cache, Log};
use Symfony\Component\HttpFoundation\Response;

class DriveAccess
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = Auth::user();

        if (!$user) {
            return redirect()->route('login');
        }

        $documentAccess = Cache::get('document_access_' . $user->id, false);
 
        // Log::info('Document access check', [
        //     'userId'      => $user->id,
        //     'accessValue' => $documentAccess,
        //     'hasAccess'   => $documentAccess === true,
        //     'route'       => $request->route()->getName(),
        // ]);

        // Exclui a rota documents.protect da verificação
        if ($request->route()->getName() === 'tool.drive.lock') {
            return $next($request);
        }

        if (!$documentAccess) {
            return redirect()->route('tool.drive.locked');
        }

        return $next($request);
    }
}
