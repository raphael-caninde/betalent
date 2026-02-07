<?php

namespace App\Enums;

enum TransactionMethodEnum: string
{
    case transfer = 'transferencia';
    case pix = 'pix';
    case ticket = 'boleto';
    case credit_card = 'credit_card';
}
