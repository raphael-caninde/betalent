<?php

namespace App\Enums\Features\Whatsapp;

enum WhatsappMessageButtonsEnum: string
{
    case CONFIRM = 'Confirmar';
    case RESCHEDULE_REQUEST = 'Pedir para remarcar';
    case SUPPORT_REQUEST = 'Suporte';
    case PATIENT_ARIVED = 'Sim, já estou aqui';
    case PATIENT_ARIVING = 'Estou chegando';
    case JOIN_MEET = 'Entrar na sessão';

    public function getButtonConfig(): array
    {
        return match ($this) {
            self::CONFIRM => [
                "type" => "button",
                "sub_type" => "quick_reply",
                "index" => 0,
                "parameters" => [
                    [
                        "type" => "text",
                        "text" => $this->value
                    ]
                ]
            ],
            
            self::RESCHEDULE_REQUEST => [
                "type" => "button",
                "sub_type" => "quick_reply",
                "index" => 1,
                "parameters" => [
                    [
                        "type" => "text",
                        "text" => $this->value
                    ]
                ]
            ],
            
            self::SUPPORT_REQUEST => [
                "type" => "button",
                "sub_type" => "quick_reply",
                "index" => 2,
                "parameters" => [
                    [
                        "type" => "text",
                        "text" => $this->value
                    ]
                ]
            ],
            
            self::PATIENT_ARIVED => [
                "type" => "button",
                "sub_type" => "quick_reply",
                "index" => 0,
                "parameters" => [
                    [
                        "type" => "text",
                        "text" => $this->value
                    ]
                ]
            ],
            
            self::PATIENT_ARIVING => [
                "type" => "button",
                "sub_type" => "quick_reply",
                "index" => 1,
                "parameters" => [
                    [
                        "type" => "text",
                        "text" => $this->value
                    ]
                ]
            ],
        };
    }

    public function getUrlButtonConfig($url): array
    {
        return match ($this) {
            self::JOIN_MEET => [
                "type" => "button",
                "sub_type" => "url",
                "index" => 0,
                "parameters" => [
                    [
                        "type" => "text",
                        "parameter_name" => "1",
                        "text" => $url
                    ]
                ]
            ],
        };
    }
}