<?php

namespace App\Services\Tools\GoogleCalendar;

use App\Models\User;
use App\Traits\CacheableTrait;
use Illuminate\Support\Facades\{Auth, DB, Log};
use Laravel\Socialite\Facades\Socialite;

class GoogleAuthService
{
    use CacheableTrait;

    public function __construct()
    {
    }

    public function redirect(string $provider = 'google')
    {
        //@phpstan-ignore-next-line
        return Socialite::driver($provider)
            ->scopes([
                'https://www.googleapis.com/auth/calendar',
                'https://www.googleapis.com/auth/calendar.events',
                'https://www.googleapis.com/auth/calendar.events.readonly',
            ])
            ->redirectUrl(config('services.google.redirect'))
            ->with([
                'access_type' => 'offline',
                'prompt'      => 'consent',
            ])
            ->redirect();
    }

    public function callback(string $provider = 'google')
    {
        try {
            $data = Socialite::driver($provider)->user();

            $user = Auth::user();
            Log::channel('google_calendar')->info('user logado: ' . $user);

            //@phpstan-ignore-next-line
            if ($data->token) {
                Log::channel('google_calendar')->info('Dados retornados do Google: ' . json_encode($data));

                $this->saveTokens($user, $data);

                $cacheKey = $this->getCacheKeyUserWithRelationships($user->id);
                $this->forgetCache($cacheKey);

                $channelId  = 'calendar_' . str_replace('.', '', uniqid('', true));
                $webhookUrl = route('webhooks.google-calendar');

                Log::channel('google_calendar')->info('Criando canal de notificação: ', [
                    'channelId'  => $channelId,
                    'webhookUrl' => $webhookUrl,
                    'user'       => $user,
                ]);

                $user = User::find($user->id);

                app(GoogleWebhookService::class)->setupPushNotifications($user, $channelId, $webhookUrl);

                return redirect()->route('dashboard');
            }

            Log::channel('google_calendar')
                ->error('Erro ao processar o callback do Google Calendar: ' . json_encode($data));

            return redirect()->route('dashboard')
                ->with('error', 'Erro ao processar o callback do Google Calendar');
        } catch (\Exception $e) {
            Log::channel('google_calendar')
                ->error('Erro ao processar o callback do Google Calendar: ' . $e->getMessage());

            return redirect()->route('dashboard')
                ->with('error', 'Erro ao processar o callback do Google Calendar');
        }
    }

    private function saveTokens(User $user, $data): void
    {
        DB::table('users')->where('id', $user->id)->update([
            'google_calendar_access_token'  => $data->token,
            'google_calendar_refresh_token' => $data->refreshToken, // @phpstan-ignore-line
            'google_calendar_expires_in'    => $data->expiresIn, // @phpstan-ignore-line
            'google_calendar_sync_enabled' => true
        ]);
    }
}
