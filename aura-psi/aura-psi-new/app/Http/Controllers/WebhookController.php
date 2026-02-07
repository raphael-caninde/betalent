<?php

namespace App\Http\Controllers;

use App\Services\Tools\GoogleCalendar\CalendarService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class WebhookController extends Controller
{
    protected $calendarService;

    public function __construct(CalendarService $calendarService)
    {
        $this->calendarService = $calendarService;
    }

    /**
     * Recebe notificações do Google Calendar
     *
     * @param Request $request
     */
    public function googleCalendarWebhook(Request $request)
    {

        try {
            Log::channel('google_calendar')->info('Webhook do Google Calendar recebido', [
                'headers' => $request->headers->all(),
                'content' => $request->getContent(),
            ]);

            // Processar a notificação
            $headers = $this->extractGoogleHeaders($request);
            $content = $request->getContent();

            $this->calendarService->processPushNotification($headers, $content);

            return response()->noContent(200);
        } catch (\Exception $e) {
            Log::channel('google_calendar')->error('Erro ao processar webhook do Google Calendar: ' . $e->getMessage());

            return response()->json(['error' => 'Erro interno'], 500);
        }
    }

    /**
     * Extrai os cabeçalhos relevantes para processamento de webhooks do Google
     *
     * @param Request $request
     * @return array
     */
    private function extractGoogleHeaders(Request $request): array
    {
        $relevantHeaders = [
            'X-Goog-Channel-ID'         => $request->header('X-Goog-Channel-ID'),
            'X-Goog-Resource-ID'        => $request->header('X-Goog-Resource-ID'),
            'X-Goog-Resource-State'     => $request->header('X-Goog-Resource-State'),
            'X-Goog-Changed'            => $request->header('X-Goog-Changed'),
            'X-Goog-Resource-URI'       => $request->header('X-Goog-Resource-URI'),
            'X-Goog-Message-Number'     => $request->header('X-Goog-Message-Number'),
            'X-Goog-Channel-Expiration' => $request->header('X-Goog-Channel-Expiration'),
        ];

        return array_filter($relevantHeaders);
    }
}
