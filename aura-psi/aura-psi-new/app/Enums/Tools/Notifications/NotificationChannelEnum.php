<?php

namespace App\Enums\Tools\Notifications;

enum NotificationChannelEnum: string
{
    case WHATSAPP = 'WhatsApp';
    case EMAIL    = 'email';
}
