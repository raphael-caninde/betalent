<?php

namespace App\Enums\Features\Whatsapp;

enum WhatsappMessageStatusEnum: string
{
    case PENDING = 'pending';      // agendado para envio
    case ACCEPTED = 'accepted'; // Whatsapp aceitou o pedido de envio
    case SENT = 'sent';         // enviado para a API
    case DELIVERED = 'delivered';    // WhatsApp confirmou entrega
    case READ = 'read';         // destinatário leu/marco visualizado
    case RESPONDED = 'responded';    // houve interação (botão, texto, etc.)
    case FAILED = 'failed';       // erro de envio
    case CANCELLED = 'cancelled';     // envio cancelado manualmente/sistema
}