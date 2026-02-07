<?php

namespace App\Enums\Tools\Notification;

enum ToolNotificationStatusEnum: string
{
    case PENDING = 'pending';
    case SENT    = 'sent';
}
