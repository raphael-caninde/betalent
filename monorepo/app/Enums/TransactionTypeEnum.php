<?php

namespace App\Enums;

enum TransactionTypeEnum: string
{
    case deposit = 'deposito';
    case withdraw = 'saque';
    case withdraw_company = 'saque para empresa';
    case purchase = 'compra';
    case payment = 'pagamento';
    case payment_rent = 'pagamento de aluguel';
    case deposit_sale = 'deposito de venda';
    case deposit_rent = 'deposito de aluguel';
    case deposit_indication = 'deposito de indicacao';
}
