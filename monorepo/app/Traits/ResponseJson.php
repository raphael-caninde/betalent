<?php

namespace App\Traits;

use Illuminate\Http\JsonResponse;

trait ResponseJson
{
    /**
     * @param array $data
     * @param int $status
     * @return JsonResponse
     */
    public static function responseJson(array $data = [], int $status = 200): JsonResponse
    {
        return response()->json([
            'data' => $data
        ], $status);
    }
}
