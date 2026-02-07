<?php

namespace App\Enums\Tools\Appointments;

enum AppointmentStatusEnum: string
{
    case PENDING   = 'pending';
    case CONFIRMED = 'confirmed';
    // case RESCHEDULED = 'rescheduled';
    case CANCELLED = 'cancelled';
    case DONE      = 'done';
}
