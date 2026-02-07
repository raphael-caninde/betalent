<?php

namespace App\Services\Asaas;

use GuzzleHttp\Promise\PromiseInterface;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\Client\Response;

interface AsaasClientServiceContract
{
    /**
     * @param string $path
     * @param array $data
     * @return PromiseInterface|Response
     */
    public function post(string $path, array $data): PromiseInterface|Response;

    /**
     * @param string $path
     * @return PromiseInterface|Response
     */
    public function get(string $path): PromiseInterface|Response;

    /**
     * @param string $path
     * @param array $data
     * @return PromiseInterface|Response
     * @throws RequestException
     */
    public function transfer(string $path, array $data): PromiseInterface|Response;
}
