<?php

namespace App\Services\OneSignal;

use Illuminate\Support\Facades\Http;

class OneSignalEmailService
{
    protected $appId;
    protected $apiKey;

    public function __construct()
    {
        $this->appId = config('services.onesignal.app_id');
        $this->apiKey = config('services.onesignal.key');
    }

    public function sendPasswordResetEmail($email, $token)
    {
        $emailBody = $this->getEmailTemplate($token);

        try {
            $response = Http::withHeaders([
                'Authorization' => 'Basic ' . $this->apiKey,
                'Content-Type' => 'application/json',
            ])->post(
                'https://onesignal.com/api/v1/notifications?c=email',
                [
                    'app_id' => $this->appId,
                    'email_to' => [$email],
                    'email_subject' => 'Recuperação de Senha - Trilha',
                    'email_body' => $emailBody,
                    'email_from_name' => 'Trilha',
                    'email_from_address' => 'contato@trilha.online',
                ]
            );

            if ($response->successful()) {
                return true;
            }

            return false;

        } catch (\Exception $e) {
            return false;
        }
    }

    protected function getEmailTemplate($token)
    {
        return "
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset='utf-8'>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background-color: #263058; color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { background-color: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
                .token-box { background-color: #fff; border: 2px solid #263058; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0; }
                .token { font-size: 32px; font-weight: bold; color: #263058; letter-spacing: 8px; }
                .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
                .warning { background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 12px; margin: 20px 0; }
            </style>
        </head>
        <body>
            <div class='container'>
                <div class='header'>
                    <h1>Recuperação de Senha</h1>
                </div>
                <div class='content'>
                    <p>Olá,</p>
                    <p>Você solicitou a recuperação de senha da sua conta na Trilha.</p>
                    <p>Use o código abaixo para redefinir sua senha:</p>

                    <div class='token-box'>
                        <div class='token'>{$token}</div>
                    </div>

                    <div class='warning'>
                        <strong>Importante:</strong>
                        <ul>
                            <li>Este código é válido por 10 minutos</li>
                            <li>Não compartilhe este código com ninguém</li>
                            <li>Se você não solicitou esta recuperação, ignore este email</li>
                        </ul>
                    </div>

                    <p>Para sua segurança, este código expira em breve.</p>
                </div>
                <div class='footer'>
                    <p>Este é um email automático, por favor não responda.</p>
                </div>
            </div>
        </body>
        </html>
        ";
    }
}
