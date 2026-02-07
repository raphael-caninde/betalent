<?php

namespace App\Enums\Tools\Appointments;

enum AppointmentRecurrencePaymentEnum: string
{
    case APPOINTMENT = 'appointment';
    case MONTH       = 'month';
}
