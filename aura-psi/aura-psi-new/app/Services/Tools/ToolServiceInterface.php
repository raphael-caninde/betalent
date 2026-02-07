<?php

declare(strict_types = 1);

namespace App\Services\Tools;

use App\Models\{Tool};

interface ToolServiceInterface
{
    public function find(int|string $id): Tool;

    public function all();
}
