<?php

namespace App\Enums\Tools\Appointments;

enum AppointmentSendBeforeNotification: string
{
    case SAME_DAY                = 'same_day';
    case ONE_DAY_BEFORE_SAME_DAY = 'one_day_before_same_day';
    case ONE_DAY_BEFORE          = 'one_day_before';
    case TWO_DAY_BEFORE          = 'two_day_before';
    case THREE_DAY_BEFORE        = 'three_day_one_before';
}
