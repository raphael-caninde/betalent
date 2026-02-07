<?php

namespace App\Services\Enterprise;

interface EnterpriseServiceContract
{
    public function formatFeatures(array $enterprise): array;
}
