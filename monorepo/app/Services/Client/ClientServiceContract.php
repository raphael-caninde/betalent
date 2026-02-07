<?php

namespace App\Services\Client;

use Illuminate\Database\Eloquent\Model;

interface ClientServiceContract
{
    public function create(array $data): Model;
}
