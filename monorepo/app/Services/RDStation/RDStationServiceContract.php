<?php

namespace App\Services\RDStation;

use App\Models\Client;
use App\Models\PropertyAgency;

interface RDStationServiceContract
{
    public function createDeal(Client $client, string $campaignId, array $data);

    public function createNotation(string $dealId, string $text, string $userId): void;

    public function createAgency(PropertyAgency $client);
}
