<?php

declare(strict_types = 1);

namespace App\Services\LifeClock;

interface LifeClockServiceInterface
{
    // public function all();
    public function find(int $id);
    public function createOrUpdate(array $appointments);

}
