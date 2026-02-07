<?php

namespace App\Services\Transfer;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

interface TransferServiceContract
{
    /**
     * @param Request $data
     * @return JsonResponse
     */
    public function verifyTransferAsaas(Request $data): JsonResponse;
}
