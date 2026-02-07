<?php

declare(strict_types = 1);

namespace App\Services\Tools;

use App\Models\{Tool};

class ToolService implements ToolServiceInterface
{
    public function find(int|string $id): Tool
    {
        return Tool::find($id);
    }

    public function all()
    {
        return Tool::all();
    }
}
