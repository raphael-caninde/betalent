<?php

namespace App\Services\RDStation;

use App\Models\Client;
use App\Models\PropertyAgency;
use Exception;
use Illuminate\Support\Facades\Log;

class RDStationService implements RDStationServiceContract
{
    private RDStationClientServiceContract $client;

    public function __construct(RDStationClientServiceContract $RDStationClientService)
    {
        $this->client = $RDStationClientService;
    }

    public function createDeal(Client $client, string $campaignId, array $data)
    {
        try {
            $data['campaign']['_id'] = $campaignId;
            $data['contacts'][] = [
                'name' => $client->name,
                'phones' => [
                    [
                        'phone' => str_replace(['(', ')', ' ', '-'], '', $client->phone),
                        'type' => 'cellphone'
                    ]
                ]
            ];

            $data['deal']['deal_stage_id'] =  "64e797f4603368001ba9a22c";
            $data['deal']['name'] = $client->name;

            $data['deal_source']['_id'] = "65b98bde91e6b3000f4ce028";

            return $this->client->post('deals', $data);
        } catch (Exception $exception) {
            Log::alert("Error on create deal to RDStation", [$exception]);
        }
    }

    public function createNotation(string $dealId, string $text, string $userId): void
    {
        try {
            $data['activity'] = [
                'deal_id' => $dealId,
                'text' => $text,
                'user_id' => $userId
            ];

            $this->client->post('activities', $data);
        } catch (Exception $exception) {
            Log::alert("Error on create notation to RDStation", [$exception]);
        }
    }

    public function createAgency(PropertyAgency $client)
    {
        $campaignId = "667ca3ad2cff0700017afc71";
        $dealStageId = "66742e0cf8648f0018f454e6";
        $sourceId = "6685bfb50b7369000f7cda95";

        try {
            $data['campaign']['_id'] = $campaignId;
            $data['contacts'][] = [
                'name' => $client->name,
                'phones' => [
                    [
                        'phone' => str_replace(['(', ')', ' ', '-'], '', $client->phone),
                        'type' => 'cellphone'
                    ]
                ]
            ];

            $data['deal']['deal_stage_id'] = $dealStageId;
            $data['deal']['name'] = $client->name;

            $data['deal_source']['_id'] = $sourceId;

            return $this->client->post('deals', $data);
        } catch (Exception $exception) {
            Log::alert("Error on create agency on RDStation", [$exception]);
        }
    }
}
