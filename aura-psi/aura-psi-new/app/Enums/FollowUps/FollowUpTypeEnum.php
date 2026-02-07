<?php

namespace App\Enums\FollowUps;

enum FollowUpTypeEnum: string
{
    case FOLLOW_UP       = 'follow_up';
    case CHARGE          = 'cobrança';
    case CHARGE_DUE_DATE = 'vencimento';
}
