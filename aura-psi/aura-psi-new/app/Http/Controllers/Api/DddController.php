<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\DddResolver;
use Illuminate\Http\Request;

class DddController extends Controller
{
    public function __invoke(Request $request, DddResolver $resolver)
    {
        $data = $request->validate([
            'uf'   => 'required|string|size:2',
            'city' => 'required|string|min:2',
        ]);

        $ddd = $resolver->resolve($data['uf'], $data['city']);

        return response()->json([
            'uf' => strtoupper($data['uf']),
            'city' => $data['city'],
            'ddd' => $ddd,
        ]);
    }
}
