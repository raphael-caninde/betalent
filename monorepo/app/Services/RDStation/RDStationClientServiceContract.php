<?php

namespace App\Services\RDStation;

use GuzzleHttp\Promise\PromiseInterface;
use Illuminate\Http\Client\Response;

interface RDStationClientServiceContract
{
    public function post(string $path, array $data): PromiseInterface|Response;

    public function get(string $path): PromiseInterface|Response;
}
