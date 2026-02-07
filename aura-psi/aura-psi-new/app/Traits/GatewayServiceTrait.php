<?php

namespace App\Traits;

use App\Enums\Tools\Agilidade\ToolAgilidadeEnum;
use App\Enums\Tools\Appointments\{AppointmentTypeEnum, ToolAppointmentEnum};
use App\Enums\Tools\Finance\ToolFinanceEnum;
use App\Models\{Notification, Subscription, User};
use App\Services\Tools\Notification\NotificationService;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;

trait GatewayServiceTrait
{
    use CacheableTrait;

    private function syncToolsAndNotification(Subscription $subscription, array $requestData, $user): void
    {

        // Converter string para Carbon
        $expiresAt = Carbon::parse($subscription->expires_at);

        //se a ferramenta for agilidade, associa todas as outras ferramentas ao usuario
        if (isset($requestData['toolKey']) && $requestData['toolKey'] == ToolAgilidadeEnum::KEY->value) {

            // Busca todas as ferramentas que o usuário já tem
            $userTools = $user->tools->pluck('id')->toArray(); // Pega os IDs das ferramentas do usuário

            // Busca todas as ferramentas cadastradas
            $allTools = $this->toolService->all();

            // Filtra as ferramentas removendo as que o usuário já tem
            $availableTools = $allTools->filter(function ($tool) use ($userTools) {
                return !in_array($tool->id, $userTools); // Verifica se a ferramenta não está nas ferramentas do usuário
            });

            // Agora $availableTools contém apenas as ferramentas que o usuário ainda não tem
            foreach ($availableTools as $tool) {

                try {
                    // Ativa a ferramenta para o usuário
                    $user->activateTool($tool->id, $expiresAt);

                    // Se a ferramenta for de sessão ou financeiro, cria as mensagens de notificação
                    if ($tool->key == ToolFinanceEnum::KEY->value || $tool->key == ToolAppointmentEnum::KEY->value) {

                        Notification::firstOrCreate(
                            [
                                'tool_id' => $tool->id,  // Condição de busca pelo tool_id
                                'user_id' => $user->id,  // Adiciona a condição de busca pelo user_id
                            ],
                            [
                                'title'        => $tool->title,
                                'description'  => NotificationService::setToolDescription($tool->key),
                                'whatsapp'     => true,
                                'email'        => false,
                                'message'      => NotificationService::setToolMessage($tool->key),
                                'type'         => $tool->key,
                                'message_type' => AppointmentTypeEnum::INDIVIDUAL->value,
                            ]
                        );

                    }
                } catch (\Exception $e) {
                    Log::error("Erro ao associar ferramentas", [
                        'error'   => $e->getMessage(),
                        'tool_id' => $tool->id,
                        'user_id' => $user->id,
                    ]);
                }
            }
        }

        //ativa a ferramenta para o usuáro
        $user->activateTool($requestData['toolId'], $expiresAt);

        //se a ferramenta for de sessão ou financeiro, cria uma entidade de notificação
        if ($requestData['toolKey'] == ToolFinanceEnum::KEY->value ||
            $requestData['toolKey'] == ToolAppointmentEnum::KEY->value) {

            NotificationService::create($requestData, $user->id);

        }

        Notification::firstOrCreate(
            [
                'tool_id' => $tool->id,   /** @phpstan-ignore-line */
                'user_id' => $user->id,  // Adiciona a condição de busca pelo user_id
            ],
            [

                'title'        => 'Financeiro',
                'description'  => 'Cobrança do Pacote',
                'whatsapp'     => true,
                'email'        => false,
                'message'      => NotificationService::CreateFinancePackageMessage(),
                'type'         => ToolFinanceEnum::KEY->value,
                'message_type' => AppointmentTypeEnum::PACKAGE->value,
            ]
        );

        //limpa o cache
        $this->forgetCache($this->getCacheKeyCheckIfUserHasToolByKey($user->id));
        $this->forgetCache($this->getCacheKeyUserWithRelationships($user->id));
    }
}
