<?php

namespace App\Enums\Tools\AuraCalendar;

enum CalendarEventStatusEnum: string
{
    case PENDING                     = 'pending';
    case CANCELED                    = 'canceled';
    case CONFIRMED                   = 'confirmed';
    case IN_PROGRESS                 = 'in_progress';
    case PATIENT_WANTS_TO_RESCHEDULE = 'patient_wants_to_reschedule';
    case RESCHEDULED                 = 'rescheduled';
    case DONE                        = 'done';
    case PATIENT_ABSENT              = 'patient_absent';
}
