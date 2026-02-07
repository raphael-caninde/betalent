<?php

namespace App\Services\Asaas;

use GuzzleHttp\Promise\PromiseInterface;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response as BaseResponse;

class AsaasClientService implements AsaasClientServiceContract
{
    protected PendingRequest $client;
    protected string $baseUri;

    public function __construct()
    {
        $this->client = Http::acceptJson()
            ->timeout(config('gateway.asaas.time_out'))
            ->withHeaders([
                'access_token' => config('gateway.asaas.token'),
                'Content-Type' => 'application/json'
            ]);
        $this->baseUri = config('gateway.asaas.uri_api');
    }

    /**
     * @param string $path
     * @param array $data
     * @return PromiseInterface|Response
     * @throws RequestException
     */
    public function post(string $path, array $data): PromiseInterface|Response
    {
        $response = $this->client->post($this->baseUri.$path, $data);
        return $this->verifyResponseValidation($response);
    }

    /**
     * @param string $path
     * @return PromiseInterface|Response
     * @throws RequestException
     */
    public function get(string $path): PromiseInterface|Response
    {
        $response = $this->client->get($this->baseUri.$path);
        return $this->verifyResponse($response);
    }

    /**
     * @param string $path
     * @param array $data
     * @return PromiseInterface|Response
     * @throws RequestException
     */
    public function transfer(string $path, array $data): PromiseInterface|Response
    {
        $response = $this->client->post(config('gateway.asaas.uri_api_transfer').$path, $data);
        return $this->verifyResponse($response);
    }

    /**
     * @param PromiseInterface|Response $response
     * @return PromiseInterface|Response
     * @throws RequestException
     */
    private function verifyResponse(PromiseInterface|Response $response): PromiseInterface|Response
    {
        if ($response->clientError() || $response->serverError()) {
            Log::critical('Error in (verifyResponse) ' . self::class, [
                'exception' => $response->toException()
            ]);
            $response->throw();
            return $response->toException();
        }
        return $response;
    }

    /**
     * @param PromiseInterface|Response $response
     * @return PromiseInterface|Response
     */
    private function verifyResponseValidation(PromiseInterface|Response $response): PromiseInterface|Response
    {
        if ($response->status() == BaseResponse::HTTP_UNPROCESSABLE_ENTITY || $response->status() == BaseResponse::HTTP_BAD_REQUEST) {
            Log::critical('Error in (verifyResponseValidation) ' . self::class, [
                'exception' => $response->toException()
            ]);

            $response->throw();
            return $response->toException();
        }
        return $response;
    }
}
