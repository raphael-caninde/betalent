<?php

namespace App\Enums\Patients\Settings\Appointment;

enum Recurrence: string
{
    case DAILY = 'daily';
    case WEEKLY = 'weekly';
    case BIWEEKLY = 'biweekly';
    case MONTHLY = 'monthly';
    case CUSTOM = 'custom';
}
