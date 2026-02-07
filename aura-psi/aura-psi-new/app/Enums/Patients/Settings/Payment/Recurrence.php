<?php

namespace App\Enums\Patients\Settings\Payment;

enum Recurrence: string
{
    case PER_APPOINTMENT = 'per_appointment';
    case PACKAGE_OF_APPOINTMENTS = 'package_of_appointments';
    case MONTHLY_FEE = 'monthly_fee';
}
