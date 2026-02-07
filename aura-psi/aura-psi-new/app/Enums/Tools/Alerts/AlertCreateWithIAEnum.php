<?php

namespace App\Enums\Tools\Alerts;

enum AlertCreateWithIAEnum: string
{
    case TITLE       = 'Gerando agendamento...';
    case DESCRIPTION = 'Estamos gerando o agendamento, iremos te avisar assim que estiver pronto 😉';
}
