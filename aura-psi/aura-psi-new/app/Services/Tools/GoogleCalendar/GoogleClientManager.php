<?php

namespace App\Services\Tools\GoogleCalendar;

use App\Models\User;
use App\Traits\CacheableTrait;
use Google\Client;
use Illuminate\Support\Facades\{DB, Log};

class GoogleClientManager
{
    use CacheableTrait;

    public function __construct()
    {
    }

    public function getGoogleClient(User $user): Client
    {
        $client = new Client();
        $client->setClientId(config('services.google.client_id'));
        $client->setClientSecret(config('services.google.client_secret'));
        $client->setRedirectUri(config('services.google.redirect'));

        Log::channel('google_calendar')->debug('Setting access token', [
            'user_id'      => $user->id,
            'token_exists' => !empty($user->google_calendar_access_token),
            'token_length' => $user->google_calendar_access_token ? strlen($user->google_calendar_access_token) : 0,
        ]);

        $this->setAccessToken($client, $user);

        if ($client->isAccessTokenExpired()) {
            $this->refreshAccessToken($client, $user);
        }

        $cacheKey = $this->getCacheKeyUserWithRelationships($user->id);
        $this->forgetCache($cacheKey);

        return $client;
    }

    private function setAccessToken(Client $client, User $user): void
    {
        $accessToken = $user->google_calendar_access_token;

        if (is_string($accessToken) && !empty($accessToken)) {
            $decoded = json_decode($accessToken, true);

            if (json_last_error() === JSON_ERROR_NONE) {
                $client->setAccessToken($accessToken);
            } else {
                $tokenArray = [
                    'access_token'  => $accessToken,
                    'token_type'    => 'Bearer',
                    'expires_in'    => $user->google_calendar_expires_in,
                    'refresh_token' => $user->google_calendar_refresh_token,
                ];
                $client->setAccessToken($tokenArray);
            }
        } else {
            throw new \Exception('No valid Google Calendar access token found for user');
        }
    }

    private function refreshAccessToken(Client $client, User $user): void
    {
        Log::channel('google_calendar')->info('Access token expired, refreshing...', [
            'user_id' => $user->id,
        ]);

        $newToken = $client->fetchAccessTokenWithRefreshToken($user->google_calendar_refresh_token);

        if (isset($newToken['error'])) {
            Log::channel('google_calendar')->error('Failed to refresh access token', [
                'user_id'           => $user->id,
                'error'             => $newToken['error'],
                'error_description' => $newToken['error_description'] ?? 'No description',
            ]);

            throw new \Exception('Failed to refresh Google Calendar access token: ' . $newToken['error']);
        }

        if (!isset($newToken['access_token'])) {
            Log::channel('google_calendar')->error('Refresh token response missing access_token', [
                'user_id'  => $user->id,
                'response' => $newToken,
            ]);

            throw new \Exception('Google Calendar token refresh did not return access_token');
        }

        DB::table('users')->where('id', $user->id)->update([
            'google_calendar_access_token' => $newToken['access_token'],
        ]);

        $client->setAccessToken($newToken);
        $user->refresh();

        Log::channel('google_calendar')->info('Access token refreshed successfully', [
            'user_id' => $user->id,
        ]);
    }
}
