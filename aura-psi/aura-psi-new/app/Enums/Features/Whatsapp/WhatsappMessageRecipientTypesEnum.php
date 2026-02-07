<?php

namespace App\Enums\Features\Whatsapp;

enum WhatsappMessageRecipientTypesEnum: string
{
    case PATIENT = 'patient';
    case PSI = 'psi';
}