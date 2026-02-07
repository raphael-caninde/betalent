<?php

namespace App\Enums\Tools\Appointments;

enum AppointmentRecurrenceEnum: string
{
    case WEEKLY   = 'weekly';
    case BIWEEKLY = 'biweekly';
    case MONTH    = 'monthly';
    case UNIQUE   = 'unique';
    case CUSTOM   = 'custom';
}
