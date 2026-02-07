<?php

namespace App\Services\RDStation;

use GuzzleHttp\Promise\PromiseInterface;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response as BaseResponse;

class RDStationClientService implements RDStationClientServiceContract
{
    protected string $baseUri;
    private PendingRequest $client;
    private string $token;

    public function __construct()
    {
        $this->client = Http::acceptJson()
            ->timeout(config('services.rd_station.timeout'));

        $this->baseUri = config('services.rd_station.crm.base_uri');

        $this->token = config('services.rd_station.crm.token');
    }

    public function post(string $path, array $data): PromiseInterface|Response
    {
        $response = $this->client->post($this->baseUri . $path . '?token=' . $this->token, $data);
        return $this->verifyResponseValidation($response);
    }

    public function get(string $path): PromiseInterface|Response
    {
        $response = $this->client->get($this->baseUri . $path . '?token=' . $this->token);
        return $this->verifyResponse($response);
    }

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
