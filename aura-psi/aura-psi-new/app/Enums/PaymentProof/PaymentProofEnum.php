<?php

namespace App\Enums\PaymentProof;

enum PaymentProofEnum: string
{
    // o Sistema identificou um comprovante de pagamento, mas precisa de uma confirmação manual
    case CONFIRMATION_MANUAL_REVIEW = 'confirmation_manual_review';
}
