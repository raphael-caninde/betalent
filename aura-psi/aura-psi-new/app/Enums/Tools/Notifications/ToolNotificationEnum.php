<?php

namespace App\Enums\Tools\Notifications;

enum ToolNotificationEnum: string
{
    case KEY                    = 'notification';
    case ROUTE                  = 'notifications.index';
    case SESSION_CONFIRMATION   = 'Confirmação de Sessão';
    case SESSION_CHARGE         = 'Cobrança da Sessão';
    case SESSION_PACKAGE_CHARGE = 'Cobrança do Pacote';
}
