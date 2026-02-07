<?php

namespace App\Repositories;

use App\Enums\CompositionTypeEnum;
use App\Models\Composition;
use App\Repositories\Contracts\CompositionContractRepository;
use Illuminate\Database\Eloquent\Collection;

class CompositionRepository implements CompositionContractRepository
{
    public function __construct(protected Composition $model)
    {
    }

    public function getSellerByTrailId(int $trailId): ?Collection
    {
        return $this->model
            ->whereHas('compositionTrails', function ($query) use ($trailId) {
                $query->where('trail_id', $trailId);
            })
            ->where('type', CompositionTypeEnum::SELLER->value)
            ->get();
    }
}
