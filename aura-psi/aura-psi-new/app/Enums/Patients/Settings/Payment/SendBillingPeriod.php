<?php

namespace App\Enums\Patients\Settings\Payment;

enum SendBillingPeriod: string
{
    // Recurrence is per appointment
    case TWENTY_FOUR_HOURS_BEFORE_APPOINTMENT = '24h_before_appointment';
    case RIGHT_AFTER_APPOINTMENT_ENDS = 'right_after_appointment_ends';
    case WITH_APPOINTMENT = 'with_appointment';
    case TEN_MINUTES_AFTER_APPOINTMENT = 'ten_minutes_after_appointment';

    // Recurrence is package or monthly AND Recurrence Cycle is monthly
    case BEGIN_OF_CURRENT_MONTH = 'begin_of_current_month';
    case MID_OF_CURRENT_MONTH = 'mid_of_current_month';
    case END_OF_CURRENT_MONTH = 'end_of_current_month';
    case BEGIN_OF_NEXT_MONTH = 'begin_onf_next_month';
    case CHOOSE_A_DATE = 'choose_a_date';

    // Recurrence is package AND Recurrence Cycle is number of appointments
    case WITH_FIRST_APPOINTMENT = 'with_first_appointment';
    case WITH_LAST_APPOINTMENT = 'with_last_appointment';

}
