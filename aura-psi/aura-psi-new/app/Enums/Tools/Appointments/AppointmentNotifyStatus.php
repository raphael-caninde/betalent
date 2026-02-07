<?php

namespace App\Enums\Tools\Appointments;

enum AppointmentNotifyStatus: string
{
    case PROCESSING = 'processing';
    case DONE       = 'done';
    case FAILED     = 'failed';
    case CANCELLED  = 'cancelled';
}
