<?php

namespace App\Repositories\Contracts;

use Illuminate\Database\Eloquent\Collection;

interface CompositionContractRepository
{
    public function getSellerByTrailId(int $trailId): ?Collection;
}
