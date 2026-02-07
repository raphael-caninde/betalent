<?php

namespace App\Enums\Tools\Notification;

enum ToolNotificationTypeEnum: string
{
    case EVENT_CONFIRMATION_REMINDER = 'event_confirmation_reminder';
    case EVENT_RESCHEDULE = 'event_reschedule';
    
    case INDIVIDUAL_PAYMENT_REMINDER = 'payment_reminder';
    case GROUP_PAYMENT_REMINDER = 'group_payment_reminder';

    case PACKAGE    = 'package';
    case INDIVIDUAL = 'individual';
}