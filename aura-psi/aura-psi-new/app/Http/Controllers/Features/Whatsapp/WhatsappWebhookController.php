<?php

namespace App\Http\Controllers\Features\Whatsapp;

use App\Http\Controllers\Controller;
use App\Jobs\Features\Whatsapp\{ProcessWhatsappButtonResponseJob, UpdateWhatsappMessageStatusJob};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class WhatsappWebhookController extends Controller
{
    private mixed $timezone;

    public function __construct()
    {
        $this->timezone = config('app.timezone', 'America/Sao_Paulo');
    }

    public function verify(Request $request)
    {
        $token        = $request->input('hub_verify_token');
        $challenge    = $request->input('hub_challenge');
        $mode         = $request->input('hub_mode');
        $verify_token = config('services.whatsapp.webhook_verify_token');

        if ($mode && $token) {
            if ($mode === 'subscribe' && $token === $verify_token) {
                Log::channel('whatsapp_webhook')->info('Webhook WhatsApp: Token válido');
                return response($challenge, 200);
            } else {
                Log::channel('whatsapp_webhook')->info('Webhook WhatsApp: Token inválido');
                return response('Token inválido', 403);
            }
        } else {
            Log::channel('whatsapp_webhook')->info('Webhook WhatsApp: Parâmetros ausentes');
            return response('Parâmetros ausentes', 400);
        }
    }

    public function receive(Request $request)
    {
        try {
            $payload = $request->all();

            // Verifica se há entradas no payload
            if (! isset($payload['entry']) || empty($payload['entry'])) {
                return response()->json(['status' => 'ok'], 200);
            }

            // Processa cada entry
            foreach ($payload['entry'] as $entry) {
                if (! isset($entry['changes'])) {
                    continue;
                }

                foreach ($entry['changes'] as $change) {
                    if ($change['field'] !== 'messages') {
                        continue;
                    }

                    $value = $change['value'] ?? [];

                    // Processa STATUS de mensagens enviadas (enviada, entregue, lida)
                    if (isset($value['statuses']) && ! empty($value['statuses'])) {
                        $this->processMessageStatuses($value['statuses']);
                    }

                    // Processa RESPOSTAS recebidas (texto ou botão)
                    if (isset($value['messages']) && ! empty($value['messages'])) {
                        $this->processIncomingMessages($value['messages']);
                    }
                }
            }

            return response()->json(['status' => 'ok'], 200);
        } catch (\Exception $e) {
            Log::channel('whatsapp_webhook')->error('Erro ao processar webhook do WhatsApp', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json(['status' => 'error'], 200);
        }
    }

    /**
     * Processa status de mensagens enviadas por você
     * Status possíveis: sent (enviada), delivered (entregue), read (lida), failed (falha)
     */
    private function processMessageStatuses(array $statuses)
    {
        foreach ($statuses as $status) {
            $messageId   = $status['id'] ?? null;
            $recipientId = $status['recipient_id'] ?? null;
            $statusType  = $status['status'] ?? null; // sent, delivered, read, failed
            $timestamp   = $status['timestamp'] ?? null;

            try {
                // Despacha job para atualizar status da mensagem
                UpdateWhatsappMessageStatusJob::dispatch(
                    $messageId,
                    $recipientId,
                    $statusType,
                    $timestamp,
                    $this->timezone
                );
            } catch (\Exception $e) {
                Log::channel('whatsapp_webhook')->error('Erro ao processar status de mensagem', [
                    'message_id'   => $messageId,
                    'recipient_id' => $recipientId,
                    'status'       => $statusType,
                    'timestamp'    => $timestamp,
                    'error'        => $e->getMessage(),
                    'trace'        => $e->getTraceAsString(),
                ]);
            }
        }
    }

    /**
     * Processa respostas recebidas do destinatário
     */
    private function processIncomingMessages(array $messages)
    {
        foreach ($messages as $message) {
            $messageId        = $message['id'] ?? null;
            $repliedMessageId = $message['context']['id'] ?? null;
            $from             = $message['from'] ?? null;
            $timestamp        = $message['timestamp'] ?? null;
            $type             = $message['type'] ?? null;

            switch ($type) {
                case 'text': // Paciente digitou e enviou no chat
                    $text = $message['text']['body'] ?? null;

                    Log::channel('whatsapp_webhook')->info('Mensagem de texto recebida', [
                        'message_id' => $messageId,
                        'from'       => $from,
                        'text'       => $text,
                        'timestamp'  => $timestamp,
                    ]);

                    break;

                case 'button': // Quick Replies
                    $payload = $message['button']['payload'] ?? null;
                    $this->handleButtonRepliesOnMessage($repliedMessageId, $from, $payload, $timestamp);
                    break;

                case 'interactive':
                    $interactiveType = $message['interactive']['type'] ?? null;

                    if ($interactiveType === 'button_reply') {
                        $buttonId    = $message['interactive']['button_reply']['id'] ?? null;
                        $buttonTitle = $message['interactive']['button_reply']['title'] ?? null;

                        Log::channel('whatsapp_webhook')->info('Resposta por BOTÃO INTERATIVO', [
                            'message_id'   => $messageId,
                            'from'         => $from,
                            'button_id'    => $buttonId,
                            'button_title' => $buttonTitle,
                            'timestamp'    => $timestamp,
                        ]);

                        // SaveInteractiveButtonResponse::dispatch($messageId, $from, $buttonId, $buttonTitle, $timestamp);
                    } elseif ($interactiveType === 'list_reply') {
                        $listId    = $message['interactive']['list_reply']['id'] ?? null;
                        $listTitle = $message['interactive']['list_reply']['title'] ?? null;

                        Log::channel('whatsapp_webhook')->info('Resposta por LISTA', [
                            'message_id' => $messageId,
                            'from'       => $from,
                            'list_id'    => $listId,
                            'list_title' => $listTitle,
                            'timestamp'  => $timestamp,
                        ]);

                        // SaveListResponse::dispatch($messageId, $from, $listId, $listTitle, $timestamp);
                    }

                    break;

                default:
                    $text        = null;
                    $payload     = null;
                    $buttonId    = null;
                    $buttonTitle = null;
                    $listId      = null;
                    $listTitle   = null;
                    break;
            }
        }
    }

    private function handleButtonRepliesOnMessage(string $wa_message_id, string $sender, string $button_payload, string $timestamp)
    {
        try {
            // Despacha job para processar resposta do botão
            ProcessWhatsappButtonResponseJob::dispatch(
                $wa_message_id,
                $sender,
                $button_payload,
                $timestamp,
                $this->timezone
            );
        } catch (\Exception $e) {
            Log::channel('whatsapp_webhook')->error('Erro ao despachar job de resposta por botão', [
                'message_id'     => $wa_message_id,
                'sender'         => $sender,
                'button_payload' => $button_payload,
                'error'          => $e->getMessage(),
            ]);
        }
    }
}
