<?php

namespace App\Services\Trail;

use App\Models\Trail;

interface TrailServiceContract
{
    /**
     * @param Trail $trail
     * @return mixed
     */
    public function getTicketValue(Trail $trail): mixed;
}
