<?php

namespace App\Notifications;

use App\Models\Client;
use Illuminate\Notifications\Messages\SlackMessage;
use Illuminate\Notifications\Notification;

class AlertNewClient extends Notification
{
    private Client $client;
    private array $data;

    /**
     * Create a new notification instance.
     */
    public function __construct(Client $client, array $data)
    {
        $this->client = $client;
        $this->data = $data;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['slack'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toSlack(object $notifiable): SlackMessage
    {
        $phone = str_replace(['(', ')', '-', ' '], '', $this->client->phone ?? "");

        return (new SlackMessage())
                ->content("*### Novo Cliente*: \n\n- *Nome:* {$this->client->name}\n- *Telefone:* tel://{$phone}
                    \n\n- *Whatsapp:* https://api.whatsapp.com/send?phone=55{$phone}
                    \n _Cadastrado em: {$this->client->created_at->format('H:i d/m/Y')}_
                    \n-----
                    \n *Valor Ato:* R$ {$this->data['act_value']}
                    \n *Renda mensal:* R$ {$this->data['monthly_income']}
                    \n <@U069LPT36FR>
                ");
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            //
        ];
    }
}
