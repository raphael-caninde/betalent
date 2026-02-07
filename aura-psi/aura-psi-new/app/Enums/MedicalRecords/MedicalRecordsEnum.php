<?php

namespace App\Enums\MedicalRecords;

enum MedicalRecordsEnum: string
{
    case GENERATING = 'generating';
    case GENERATED  = 'generated';
    case INCOMPLETE = 'incomplete';
    case ERROR      = 'error';
}
