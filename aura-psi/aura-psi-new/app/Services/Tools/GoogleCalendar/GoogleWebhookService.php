<?php

namespace App\Services\Tools\GoogleCalendar;

use App\Models\{Alert, Tools\AuraCalendar\Events\AuraCalendarEvent, User};
use Google\Service\Calendar;
use Illuminate\Support\Facades\Log;

class GoogleWebhookService
{
    public function __construct(
        private GoogleClientManager $clientManager
    ) {
    }

    public function setupPushNotifications(User $user, string $channelId, string $webhookUrl): bool
    {
        try {
            $client     = $this->clientManager->getGoogleClient($user);
            $service    = new Calendar($client);
            $calendarId = "primary";

            Log::channel('google_calendar')->info('Configurando notificações push para o usuário: ', [
                'user_id'    => $user->id,
                'channelId'  => $channelId,
                'webhookUrl' => $webhookUrl,
            ]);

            $channel = new \Google\Service\Calendar\Channel([
                'id'         => $channelId,
                'type'       => 'webhook',
                'address'    => $webhookUrl,
                'expiration' => strtotime('+30 days') * 1000,
                "token"      => $user->google_calendar_access_token,
                'params'     => [
                    'ttl' => '86400',
                ],
            ]);

            Log::channel('google_calendar')->info('Criando canal de notificação: ' . json_encode($channel));

            $service->events->watch($calendarId, $channel);

            Log::channel('google_calendar')->info('Configuração de notificações push concluída', [
                'user_id'    => $user->id,
                'channel_id' => $channelId,
            ]);

            $user->update([
                'google_calendar_channel_id'         => $channelId,
                'google_calendar_channel_expiration' => date('Y-m-d H:i:s', strtotime('+30 days')),
            ]);

            return true;
        } catch (\Exception $e) {
            Log::channel('google_calendar')->error('Erro ao configurar notificações push do Google Calendar: ', [
                'user_id' => $user->id,
                'error'   => $e->getMessage(),
            ]);

            return false;
        }
    }

    public function processPushNotification(array $headers): bool
    {
        try {
            $channelId   = $headers['X-Goog-Channel-ID'] ?? null;
            $resourceId  = $headers['X-Goog-Resource-ID'] ?? null;
            $state       = $headers['X-Goog-Resource-State'] ?? null;
            $changed     = $headers['X-Goog-Changed'] ?? null;
            $resourceUri = $headers['X-Goog-Resource-URI'] ?? null;

            if (!$channelId || !$resourceId || !$state) {
                Log::channel('google_calendar')->error('Notificação push inválida: Cabeçalhos incompletos', [
                    'headers' => $headers,
                ]);

                return false;
            }

            Log::channel('google_calendar')->info('Notificação push recebida do Google Calendar', [
                'channel_id'  => $channelId,
                'resource_id' => $resourceId,
                'state'       => $state,
                'changed'     => $changed,
            ]);

            $user = User::where('google_calendar_channel_id', $channelId)->first();

            if (!$user) {
                Log::channel('google_calendar')->error('Usuário não encontrado para o canal de notificação', [
                    'channel_id' => $channelId,
                ]);

                return false;
            }

            return $this->handleNotificationByState($state, $resourceUri, $user);
        } catch (\Exception $e) {
            Log::channel('google_calendar')->error('Erro ao processar notificação push do Google Calendar: ', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return false;
        }
    }

    public function renewPushNotifications(User $user, string $webhookUrl): bool
    {
        try {
            $expirationDate = new \DateTime($user->google_calendar_channel_expiration);
            $now            = new \DateTime();
            $interval       = $now->diff($expirationDate);

            if ($interval->days <= 5) {
                $this->stopPushNotifications($user);

                $channelId = uniqid('channel_', true);

                return $this->setupPushNotifications($user, $channelId, $webhookUrl);
            }

            return true;
        } catch (\Exception $e) {
            Log::channel('google_calendar')->error('Erro ao renovar notificações push do Google Calendar: ', [
                'user_id' => $user->id,
                'error'   => $e->getMessage(),
            ]);

            return false;
        }
    }

    public function stopPushNotifications(User $user): bool
    {
        try {
            $client  = $this->clientManager->getGoogleClient($user);
            $service = new Calendar($client);

            if (!$user->google_calendar_channel_id) {
                return true;
            }

            $channel = new \Google\Service\Calendar\Channel([
                'id'         => $user->google_calendar_channel_id,
                'resourceId' => $user->google_calendar_resource_id,
            ]);

            $service->channels->stop($channel);

            $user->update([
                'google_calendar_channel_id'         => null,
                'google_calendar_resource_id'        => null,
                'google_calendar_channel_expiration' => null,
            ]);

            Log::channel('google_calendar')->info('Notificações push do Google Calendar interrompidas', [
                'user_id' => $user->id,
            ]);

            return true;
        } catch (\Exception $e) {
            Log::channel('google_calendar')->error('Erro ao interromper notificações push do Google Calendar: ', [
                'user_id' => $user->id,
                'error'   => $e->getMessage(),
            ]);

            $user->update([
                'google_calendar_channel_id'         => null,
                'google_calendar_resource_id'        => null,
                'google_calendar_channel_expiration' => null,
            ]);

            return false;
        }
    }

    private function handleNotificationByState(string $state, ?string $resourceUri, User $user): bool
    {
        if ($state === 'sync') {
            return true;
        }

        if ($state === 'exists' || $state === 'update') {
            if (!$resourceUri) {
                return false;
            }

            if (preg_match('/\/events(\?|$)/', $resourceUri) && !preg_match('/\/events\/[^\/]+/', $resourceUri)) {
                Log::channel('google_calendar')->info('Notificação para coleção de eventos recebida, sincronizando eventos recentes', [
                    'resource_uri' => $resourceUri,
                    'user_id'      => $user->id,
                ]);

                return app(EventSyncService::class)->syncRecentEvents($user);
            }

            preg_match('/\/events\/([^\/]+)/', $resourceUri, $matches);
            $eventId = $matches[1] ?? null;

            if (!$eventId) {
                Log::channel('google_calendar')->error('ID do evento não encontrado na URI', [
                    'resource_uri' => $resourceUri,
                ]);

                return false;
            }

            return app(EventSyncService::class)->updateAuraCalendarEventFromGoogleEvent($eventId, $user);
        }

        if ($state === 'delete' || $state === 'cancelled') {
            return $this->handleEventDeletion($resourceUri, $user);
        }

        return true;
    }

    private function handleEventDeletion(?string $resourceUri, User $user): bool
    {
        if (!$resourceUri) {
            return false;
        }

        preg_match('/\/events\/([^\/]+)/', $resourceUri, $matches);
        $eventId = $matches[1] ?? null;

        if (!$eventId) {
            Log::channel('google_calendar')->error('ID do evento não encontrado na URI', [
                'resource_uri' => $resourceUri,
            ]);

            return false;
        }

        $calendarEvent = AuraCalendarEvent::where('event_id', $eventId)
            ->where('user_id', $user->id)
            ->first();

        if ($calendarEvent) {
            $calendarEvent->delete();

            Log::channel('google_calendar')->info('AuraCalendarEvent deletado devido à exclusão no Google Calendar', [
                'calendar_event_id' => $calendarEvent->id,
                'event_id'          => $eventId,
            ]);

            Alert::create([
                'user_id' => $user->id,
                'title'   => 'Sessão cancelada',
                'message' => "Sessão com {$calendarEvent->patient->name} foi cancelada no Google Calendar.",
                'type'    => 'warning',
                'is_read' => false,
            ]);

            app(CalendarCacheService::class)->cleanCache($user->id);

            return true;
        }

        Log::channel('google_calendar')->warning('Evento excluído não encontrado na plataforma', [
            'event_id' => $eventId,
            'user_id'  => $user->id,
        ]);

        return false;
    }
}
