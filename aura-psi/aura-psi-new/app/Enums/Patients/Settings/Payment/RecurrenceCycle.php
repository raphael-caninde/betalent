<?php

namespace App\Enums\Patients\Settings\Payment;

enum RecurrenceCycle: string
{
    case MONTHLY = 'monthly';
    case NUMBER_OF_APPOINTMENTS = 'number_of_appointments';
}
