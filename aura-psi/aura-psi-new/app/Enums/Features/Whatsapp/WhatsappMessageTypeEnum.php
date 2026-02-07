<?php

namespace App\Enums\Features\Whatsapp;

enum WhatsappMessageTypeEnum: string
{
    // 1. Confirmação de presença
    case APPOINTMENT_CONFIRMATION                            = 'appointment_confirmation';

    // 2. Lembrete de 10 minutos antes da sessão (sem link do meet)
    case APPOINTMENT_STARTS_IN_10MIN_DEFAULT_PSI             = 'reminder_10min_left_default_psi';
    case APPOINTMENT_STARTS_IN_10MIN_DEFAULT_PATIENT         = 'reminder_10min_left_default_patient';

    // 2. Lembrete de 10 minutos antes da sessão (com link do meet)
    case APPOINTMENT_STARTS_IN_10MIN_WITH_MEET_LINK_PSI      = 'reminder_10min_left_with_meet_link_psi';
    case APPOINTMENT_STARTS_IN_10MIN_WITH_MEET_LINK_PATIENT  = 'reminder_10min_left_with_meet_link_patient';
}