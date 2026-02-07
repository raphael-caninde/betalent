<?php

declare(strict_types = 1);

namespace App\Services\Tools\Finance;

use App\Enums\FollowUps\FollowUpTypeEnum;
use App\Enums\Tools\Appointments\{AppointmentStatusEnum, AppointmentTypeEnum};
use App\Enums\Tools\Finance\ToolFinancePaymentRecurrence;
use App\Enums\Tools\Finance\{ToolFinanceStatusEnum, ToolFinanceTypeEnum};
use App\Enums\Tools\Notifications\ToolNotificationStatusEnum;
use App\Models\{Appointment, PackageAppointment};
use App\Models\{Finance, User};
use App\Models\{FollowUp, Package};
use App\Traits\CacheableTrait;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\{Auth, Log};
use Illuminate\Support\Facades\DB;

class FinanceService implements FinanceServiceInterface
{
    use CacheableTrait;

    public $user_id;

    public function __construct(

    ) {
        $this->user_id = Auth::id();
    }

    public function create(array $data)
    {
        try {
            Finance::create($data);

            $this->cleanCache();
        } catch (\Exception $e) {
            Log::error($e->getMessage());
        }
    }

    public function update(Finance $finance, array $request)
    {
        $oldFinanceDate = $finance->notify_payment_at;
        $newFinanceDate = $request['notify_payment_at'];

        if (!$request['automatic_reminder']) {
            $request['notify_payment_at'] = null;
        }

        if ($oldFinanceDate != $newFinanceDate) {
            $request['notify_status'] = ToolNotificationStatusEnum::PENDING->value;
        }

        $finance->update($request);

        $this->cleanCache();
    }

    public function updatePaymentStatus(Finance $payment, array $data)
    {
        try {

            //se a sessão não está cancelada, então atualiza o status do pagamento
            if ($payment->appointment->status->value !== AppointmentStatusEnum::CANCELLED->value) {

                $payment->paid_at = ($data['status'] == true) ? now()->format('Y-m-d') : null;
                $payment->status  = ($data['status'] == true) ? ToolFinanceStatusEnum::PAID->value : ToolFinanceStatusEnum::PENDING->value;
                //$payment->notify_status = ($data['status'] == true) ? ToolNotificationStatusEnum::DONE->value : ToolNotificationStatusEnum::PENDING->value;

                if ($payment->save()) {
                    Log::channel('finance')->info('Pagamento atualizado com sucesso', ['payment' => $payment]);

                    return redirect()->back()->with('success', 'Status do pagamento atualizado com sucesso');
                }

                $this->forgetCache($this->getCacheKeyUserWithPatientsAndFinances($this->user_id));

            }

            return redirect()->back()->withErrors('A sessão foi cancelada, não é possível atualizar o status do pagamento');

        } catch (\Exception $e) {
            Log::channel('finance')->error('Erro ao atualizar status do pagamento', ['error' => $e->getMessage()]);

            return redirect()->back()->with('error', 'Erro ao atualizar status do pagamento');
        }
    }

    public function updateDigitsValuesVisibility(array $data)
    {
        try {
            $user = User::query()->where('id', $data['user_id'])->first();

            if ($user) {
                $user->show_digits_values = $data['show_digits_values'];
                $user->update();

                $this->forgetCache($this->getCacheKeyUserWithRelationships($user->id));

                return $user;
            }
        } catch (\Exception $e) {
            Log::error($e->getMessage());
        }
    }

    public function updatePayment(Request $request)
    {
        // Etapa 1: Validação dos dados
        $validated = $request->validate([
            'id'                     => 'required|exists:finances,id',
            'appointment_id'         => 'required|exists:appointments,id',
            'value'                  => 'required|numeric',
            'automatic_reminder'     => 'nullable|boolean',
            'notify_payment_at'      => 'required_if:automatic_reminder,true|nullable|date',
            'payment_follow_up_date' => 'required_if:automatic_reminder,true|nullable|date',
            'charge_due_date'        => 'required_if:automatic_reminder,true|nullable|date',
        ], [
            'id.required'                   => 'O campo ID é obrigatório.',
            'id.exists'                     => 'O ID fornecido não existe na tabela de finanças.',
            'value.required'                => 'O campo valor é obrigatório.',
            'value.numeric'                 => 'O campo valor deve ser numérico.',
            'automatic_reminder.boolean'    => 'O campo lembrete automático deve ser verdadeiro ou falso.',
            'notify_payment_at.required_if' => 'O campo data de cobrança é obrigatório quando o lembrete automático está ativado.',
            'notify_payment_at.date'        => 'O campo data de cobrança deve ser uma data válida.',
            'charge_due_date.required_if'   => 'O campo data de vencimento é obrigatório quando o lembrete automático está ativado.',
            'charge_due_date.date'          => 'O campo data de vencimento deve ser uma data válida.',
        ]);

        Log::channel('finance')->info('[Update Payment - Etapa 1]: Validação dos dados finalizada com sucesso', [
            'validated' => $validated,
        ]);

        // Etapa 2: Início da atualização do pagamento
        try {
            Log::channel('finance')->info('[Update Payment - Etapa 2]: Iniciando a atualização do pagamento', [
                'validated' => $validated,
            ]);

            DB::beginTransaction();

            // Etapa 2: Busca a sessão
            Log::channel('finance')->info('[Update Payment - Etapa 2]: Buscando a sessão', [
                'appointment_id' => $validated['appointment_id'],
            ]);

            $appointment = Appointment::find($validated['appointment_id']);

            // Etapa 2.1: Verifica se a sessão existe
            if (!$appointment) {
                Log::channel('finance')->error('[Update Payment - Etapa 2.1]: Sessão não encontrada', [
                    'appointment_id' => $validated['appointment_id'],
                ]);

                throw new \Exception('[Update Payment - Etapa 2]: Sessão não encontrada');
            }

            Log::channel('finance')->info('[Update Payment - Etapa 2.1]: Sessão encontrada com sucesso', [
                'appointment' => $appointment,
            ]);

            // Etapa 3: Verifica se a sessão está cancelada
            if ($appointment->status->value === AppointmentStatusEnum::CANCELLED->value) {
                Log::channel('finance')->error('[Update Payment - Etapa 3]: Sessão cancelada, não é possível atualizar o pagamento', [
                    'appointment_id' => $validated['appointment_id'],
                ]);

                throw new \Exception('[Update Payment - Etapa 3]: Sessão cancelada, não é possível atualizar o pagamento');
            }

            // Etapa 4: Atualiza o valor da sessão
            $appointment->value = $validated['value'];
            $appointment->save();

            Log::channel('finance')->info('[Update Payment - Etapa 4]: Valor da sessão atualizado com sucesso', [
                'appointment_id' => $validated['appointment_id'],
                'value'          => $validated['value'],
            ]);

            // Etapa 5: Busca o pagamento dessa sessão
            $finance = Finance::where('id', $validated['id'])
                ->where('appointment_id', $validated['appointment_id'])
                ->first();

            // Etapa 5.1: Verifica se o pagamento existe
            if (!$finance) {
                Log::channel('finance')->error('[Update Payment - Etapa 5]: Pagamento não encontrado', [
                    'appointment_id' => $validated['appointment_id'],
                ]);

                throw new \Exception('[Update Payment - Etapa 5]: Pagamento não encontrado');
            }

            Log::channel('finance')->info('[Update Payment - Etapa 5.1]: Pagamento encontrado com sucesso', [
                'finance' => $finance,
            ]);

            // Etapa 6: Atualiza o pagamento
            $finance->value = $validated['value'];

            switch ($validated['automatic_reminder']) {
                case true:
                    $finance->automatic_reminder = true;

                    // Etapa 6.1: Verifica se a data da cobrança mudou. Se mudou, redefine os follow ups
                    if ($finance->notify_payment_at != $validated['notify_payment_at']) {

                        $finance->notify_payment_at = $validated['notify_payment_at'];
                        $finance->notify_status     = ToolNotificationStatusEnum::PENDING->value;

                        Log::channel('finance')->info('[Update Payment - Etapa 6.1]: Data da cobrança mudou, atualizando o status da notificação para "PENDING"');

                        // Etapa 6.1.1: Verifica se o follow up de reenvio existe
                        $followUpReenvio = $finance->followUpReenvio;

                        // Se o follow up de reenvio não existe, cria um novo. Se existir, atualiza o existente.
                        if (!$followUpReenvio) {
                            $followUpReenvio = FollowUp::create([
                                'user_id'             => $this->user_id,
                                'patient_id'          => $appointment->patient_id,
                                'appointment_id'      => $appointment->id,
                                'finance_id'          => $finance->id,
                                'category'            => FollowUpTypeEnum::FOLLOW_UP->value,
                                'type'                => $finance->type,
                                'notify_follow_up_at' => $validated['payment_follow_up_date'],
                                'notify_status'       => ToolNotificationStatusEnum::PENDING->value,
                            ]);

                            Log::channel('finance')->info('[Update Payment - Etapa 6.1.1]: Follow up de reenvio criado com sucesso', [
                                'follow_up' => $followUpReenvio,
                            ]);
                        } else {
                            // Atualiza o follow up de reenvio
                            $followUpReenvio->notify_follow_up_at = $validated['payment_follow_up_date'];
                            $followUpReenvio->notify_status       = ToolNotificationStatusEnum::PENDING->value;
                            $followUpReenvio->save();

                            Log::channel('finance')->info('[Update Payment - Etapa 6.1.1]: Follow up de reenvio atualizado com sucesso', [
                                'follow_up' => $followUpReenvio,
                            ]);
                        }

                        // Etapa 6.1.2: Verifica se o follow up de vencimento existe
                        $followUpVencimento = FollowUp::where('finance_id', $finance->id)
                            ->where('category', FollowUpTypeEnum::CHARGE_DUE_DATE->value)
                            ->first();

                        // Se o follow up de vencimento não existe, cria um novo. Se existir, atualiza o existente
                        if ($followUpVencimento) {
                            // Atualiza o follow up de vencimento
                            $followUpVencimento->notify_follow_up_at = $validated['charge_due_date'];
                            $followUpVencimento->notify_status       = ToolNotificationStatusEnum::PENDING->value;
                            $followUpVencimento->save();

                            Log::channel('finance')->info('[Update Payment - Etapa 6.1.2]: Follow up de vencimento atualizado com sucesso', [
                                'follow_up' => $followUpVencimento,
                            ]);
                        } else {
                            $followUpVencimento = FollowUp::create([
                                'user_id'             => $this->user_id,
                                'patient_id'          => $appointment->patient_id,
                                'appointment_id'      => $appointment->id,
                                'finance_id'          => $finance->id,
                                'category'            => FollowUpTypeEnum::CHARGE_DUE_DATE->value,
                                'type'                => $finance->type,
                                'notify_follow_up_at' => $validated['charge_due_date'],
                                'notify_status'       => ToolNotificationStatusEnum::PENDING->value,
                            ]);

                            Log::channel('finance')->info('[Update Payment - Etapa 6.1.2]: Follow up de vencimento criado com sucesso', [
                                'follow_up' => $followUpVencimento,
                            ]);
                        }

                        break;
                    }

                    // Etapa 6.2: Verificar se houve alteração na data do follow up de reenvio
                    $followUpReenvio = $finance->followUpReenvio;

                    // Etapa 6.2.1: Verifica se existe o follow up de reenvio. Se não existir, cria um novo.
                    if ($followUpReenvio) {
                        // Etapa 6.2.2: Verifica se a data do follow up de reenvio mudou. Se mudou, atualiza o follow up de reenvio
                        if ($followUpReenvio->notify_follow_up_at != $validated['payment_follow_up_date']) {
                            $followUpReenvio->notify_follow_up_at = $validated['payment_follow_up_date'];
                            $followUpReenvio->notify_status       = ToolNotificationStatusEnum::PENDING->value;
                            $followUpReenvio->save();

                            Log::channel('finance')->info('[Update Payment - Etapa 6.2.2]: Follow up de reenvio atualizado com sucesso', [
                                'follow_up' => $followUpReenvio,
                            ]);
                        }
                    } else {
                        $followUpReenvio = FollowUp::create([
                            'user_id'             => $this->user_id,
                            'patient_id'          => $appointment->patient_id,
                            'appointment_id'      => $appointment->id,
                            'finance_id'          => $finance->id,
                            'category'            => FollowUpTypeEnum::FOLLOW_UP->value,
                            'type'                => $finance->type,
                            'notify_follow_up_at' => $validated['payment_follow_up_date'],
                            'notify_status'       => ToolNotificationStatusEnum::PENDING->value,
                        ]);

                        Log::channel('finance')->info('[Update Payment - Etapa 6.2]: Follow up de reenvio criado com sucesso', [
                            'follow_up' => $followUpReenvio,
                        ]);
                    }

                    // Etapa 6.3: Verifica se a data de vencimento mudou. Se mudou, atualiza o follow up de vencimento
                    $followUpVencimento = $finance->followUpVencimento;

                    // Etapa 6.3.1: Verifica se existe o follow up de vencimento. Se não existir, cria um novo.
                    if ($followUpVencimento) {
                        // Etapa 6.3.2: Verifica se a data do follow up de vencimento mudou. Se mudou, atualiza o follow up de vencimento
                        if ($followUpVencimento->notify_follow_up_at != $validated['charge_due_date']) {
                            // Atualiza o follow up de vencimento
                            $followUpVencimento->notify_follow_up_at = $validated['charge_due_date'];
                            $followUpVencimento->notify_status       = ToolNotificationStatusEnum::PENDING->value;
                            $followUpVencimento->save();

                            Log::channel('finance')->info('[Update Payment - Etapa 6.3.2]: Follow up de vencimento atualizado com sucesso', [
                                'follow_up' => $followUpVencimento,
                            ]);
                        }
                    } else {
                        $followUpVencimento = FollowUp::create([
                            'user_id'             => $this->user_id,
                            'patient_id'          => $appointment->patient_id,
                            'appointment_id'      => $appointment->id,
                            'finance_id'          => $finance->id,
                            'category'            => FollowUpTypeEnum::CHARGE_DUE_DATE->value,
                            'type'                => $finance->type,
                            'notify_follow_up_at' => $validated['charge_due_date'],
                            'notify_status'       => ToolNotificationStatusEnum::PENDING->value,
                        ]);

                        Log::channel('finance')->info('[Update Payment - Etapa 6.3.1]: Follow up de vencimento criado com sucesso', [
                            'follow_up' => $followUpVencimento,
                        ]);
                    }

                    break;
                case false:
                    // Etapa 6.1: Desativa o lembrete automático
                    $finance->automatic_reminder = false;
                    $finance->notify_payment_at  = null; // null
                    $finance->charge_due_date    = null; // null

                    Log::channel('finance')->info('[Update Payment - Etapa 6.1]: Lembrete automático desativado com sucesso', [
                        'finance' => $finance,
                    ]);

                    // Etapa 6.2: Deleta os follow ups
                    $finance->followUps()->delete();
                    Log::channel('finance')->info('[Update Payment - Etapa 6.2]: Follow ups deletados com sucesso');

                    break;
            }

            // Atualiza a data do charge due date em finances
            $finance->charge_due_date = $validated['charge_due_date'];
            $finance->save();

            DB::commit();
            $this->cleanCache();

            Log::channel('finance')->info('[Update Payment - Etapa 7]: Pagamento atualizado com sucesso', [
                'finance' => $finance,
            ]);

            return redirect()->back()->with('success', 'Pagamento atualizado com sucesso');

            // if ($finance->automatic_reminder) {
            //     $finance->notify_status = ToolNotificationStatusEnum::PENDING->value;

            //     // Verifica se existem follow ups para reenvio e vencimento
            //     $followUpReenvio = FollowUp::where('finance_id', $finance->id)
            //         ->where('category', FollowUpTypeEnum::FOLLOW_UP->value)
            //         ->first();

            //     $followUpVencimento = FollowUp::where('finance_id', $finance->id)
            //         ->where('category', FollowUpTypeEnum::CHARGE_DUE_DATE->value)
            //         ->first();

            //     // Calculando a data para o reenvio (2 dias após a cobrança inicial)
            //     $reenvioDate = null;

            //     if ($validated['notify_payment_at']) {
            //         $reenvioDate = Carbon::parse($validated['notify_payment_at'])->addDays(2);
            //     }

            //     // Gerenciando follow-up de reenvio
            //     if ($followUpReenvio) {
            //         // Atualiza o follow-up de reenvio existente
            //         //  $followUpReenvio->notify_follow_up_at = $reenvioDate;
            //         $followUpReenvio->notify_status = ToolNotificationStatusEnum::PENDING->value;
            //         $followUpReenvio->save();
            //     } else if ($reenvioDate) {
            //         // Cria um novo follow-up para reenvio
            //         FollowUp::create([
            //             'finance_id'          => $finance->id,
            //             'category'            => FollowUpTypeEnum::FOLLOW_UP->value,
            //             'type'                => $finance->type,
            //             'notify_follow_up_at' => $reenvioDate,
            //             'notify_status'       => ToolNotificationStatusEnum::PENDING->value,
            //         ]);
            //     }

            //     // Gerenciando follow-up de vencimento
            //     if ($followUpVencimento) {
            //         // Atualiza o follow-up de vencimento existente
            //         $followUpVencimento->notify_follow_up_at = $validated['charge_due_date'];
            //         $followUpVencimento->notify_status       = ToolNotificationStatusEnum::PENDING->value;
            //         $followUpVencimento->save();
            //     } else if ($validated['charge_due_date']) {
            //         // Cria um novo follow-up para vencimento
            //         FollowUp::create([
            //             'finance_id'          => $finance->id,
            //             'category'            => FollowUpTypeEnum::CHARGE_DUE_DATE->value,
            //             'type'                => $finance->type,
            //             'notify_follow_up_at' => $validated['charge_due_date'],
            //             'notify_status'       => ToolNotificationStatusEnum::PENDING->value,
            //         ]);
            //     }
            // }

            // if (!$finance->automatic_reminder) {
            //     $finance->notify_status = ToolNotificationStatusEnum::CANCELLED->value;
            // }

            // if ($finance->save()) {
            //     DB::commit();
            //     $this->cleanCache();

            //     return redirect()->back()->with('success', 'Pagamento atualizado com sucesso');
            // }

            // return redirect()->back()->with('error', 'Erro ao atualizar pagamento');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error($e->getMessage());

            Log::channel('finance')->error('[Update Payment - Erro ao atualizar pagamento]', [
                'error' => $e->getMessage(),
            ]);

            return redirect()->back()->with('error', 'Erro ao atualizar pagamento');
        }
    }

    public function generatePayment(Request $request)
    {

        // Etapa 1: Validação dos dados
        $validated = $request->validate([
            'patient_id'                               => 'required|exists:patients,id',
            'create_package'                           => 'required|boolean',
            'package_id'                               => 'nullable|int|exists:packages,id',
            'appointments'                             => 'required|array|min:1',
            'payment_type'                             => 'required|in:individual,package',
            'package_total_price'                      => 'required_if:payment_type,package|numeric|nullable',
            'package_payment_datetime'                 => 'required_if:payment_type,package|date|nullable',
            'package_payment_due_datetime'             => 'required_if:payment_type,package|date|nullable',
            'package_charge_follow_up_date'            => 'required_if:payment_type,package|date|nullable',
            'appointments.*.id'                        => 'required_if:payment_type,individual|int|exists:appointments,id',
            'appointments.*.date'                      => 'required_if:payment_type,individual|date|nullable',
            'appointments.*.payment_datetime'          => 'required_if:payment_type,individual|date|nullable',
            'appointments.*.charge_follow_up_datetime' => 'required_if:payment_type,individual|date|nullable',
            'appointments.*.payment_due_datetime'      => 'required_if:payment_type,individual|date|nullable',
            'appointments.*.value'                     => 'required_if:payment_type,individual|numeric|nullable',
        ]);

        Log::channel('finance')->info('[Generate Payment - Etapa 1]: Validação dos dados finalizada com sucesso', [
            'validated' => $validated,
        ]);

        try {
            // Etapa 2: Início da criação do pagamento
            Log::channel('finance')->info('[Generate Payment - Etapa 2]: Iniciando a criação do pagamento', [
                'user_id'        => Auth::id(),
                'patient_id'     => $validated['patient_id'],
                'payment_type'   => $validated['payment_type'],
                'create_package' => $validated['create_package'],
            ]);

            DB::beginTransaction();

            // Etapa 3: Configurações iniciais
            Log::channel('finance')->info('[Generate Payment - Etapa 3]: Inicializando as configurações iniciais');

            // Dados gerais
            $user               = Auth::user();
            $type               = null;
            $payment_recurrence = null;

            // Dados para os pagamentos individuais
            $appointments              = $validated['appointments'];
            $notify_payment_at         = null;
            $charge_follow_up_datetime = null;
            $charge_due_date           = null;

            // Dados para os pagamentos de pacote
            $package_id                    = null;
            $package                       = null;
            $package_payment_date          = null;
            $package_notify_payment_at     = null;
            $package_charge_follow_up_date = null;
            $package_payment_due_datetime  = null;
            $package_total_price           = null;
            // Etapa 4: Define as configurações para criar os registros financeiros
            Log::channel('finance')->info('[Generate Payment - Etapa 4]: Definindo as configurações para criar os registros financeiros');

            switch ($validated['payment_type']) {
                case ToolFinanceTypeEnum::PACKAGE->value:
                    $type               = AppointmentTypeEnum::PACKAGE->value;
                    $payment_recurrence = ToolFinanceTypeEnum::PACKAGE->value;

                    Log::channel('finance')->info('[Generate Payment - Etapa 4.1]: Usuário selecionou o tipo "PACOTE". Iniciando a configuração das datas para pagamento de pacote', [
                        'type'               => $type,
                        'payment_recurrence' => $payment_recurrence,
                    ]);

                    // Etapa 4.1: Verifica se há a necessidade de criar um novo pacote. Se não houver, buscar o pacote existente.
                    if ($validated['create_package']) {
                        Log::channel('finance')->info('[Generate Payment - Etapa 4.1]: Criando um novo pacote');

                        // Etapa 4.1.1: Definindo as configurações do novo pacote
                        $package_payment_date          = Carbon::parse($validated['package_payment_datetime'])->format('Y-m-d H:i');
                        $package_notify_payment_at     = Carbon::parse($validated['package_payment_datetime'])->format('Y-m-d H:i');
                        $package_charge_follow_up_date = Carbon::parse($validated['package_charge_follow_up_date'])->format('Y-m-d H:i');
                        $package_payment_due_datetime  = Carbon::parse($validated['package_payment_due_datetime'])->format('Y-m-d H:i');
                        $package_total_price           = $validated['package_total_price'];

                        $count_appointments   = count($appointments);
                        $firstAppointmentDate = Carbon::parse($appointments[0]['date']);
                        $monthName            = $firstAppointmentDate->locale('pt_BR')->monthName;
                        $year                 = $firstAppointmentDate->year;
                        $package_title        = "Pacote de " . ucfirst($monthName) . " - " . $year;

                        Log::channel('finance')->info('[Generate Payment - Etapa 4.1.1]: Configurações para pagamento de pacote definidas', [
                            'package_payment_date'          => $package_payment_date,
                            'package_payment_due_datetime'  => $package_payment_due_datetime,
                            'notify_payment_at'             => $notify_payment_at,
                            'package_charge_follow_up_date' => $package_charge_follow_up_date,
                            'count_appointments'            => $count_appointments,
                            'package_title'                 => $package_title,
                        ]);

                        // Etapa 4.1.2: Criar o novo pacote
                        $package = Package::create([
                            'user_id'           => $user->id,
                            'patient_id'        => $validated['patient_id'],
                            'total_price'       => $package_total_price,
                            'title'             => $package_title,
                            'description'       => "Pacote com {$count_appointments} sessões",
                            'automatic_billing' => true,
                            'payment_date'      => $package_payment_date,
                            'notify_payment_at' => $package_notify_payment_at,
                            'notified'          => ToolNotificationStatusEnum::PENDING->value,
                            'charge_due_date'   => $package_payment_due_datetime,
                            'sync_with_finance' => true,
                        ]);

                        Log::channel('finance')->info('[Generate Payment - Etapa 4.1.2]: Pacote criado com sucesso', [
                            'package_id' => $package->id,
                        ]);

                        // Etapa 4.1.3: Criar o FollowUp para o pacote
                        Log::channel('finance')->info('[Generate Payment - Etapa 4.1.3]: Criando o FollowUp para o pacote', [
                            'notify_follow_up_at' => $package_charge_follow_up_date,
                            'notify_status'       => ToolNotificationStatusEnum::PENDING->value,
                            'type'                => ToolFinanceTypeEnum::PACKAGE->value,
                        ]);

                        FollowUp::create([
                            'user_id'             => $user->id,
                            'patient_id'          => $package->patient_id,
                            'package_id'          => $package->id,
                            'finance_id'          => null,
                            'appointment_id'      => null,
                            'notify_follow_up_at' => $package_charge_follow_up_date,
                            'notify_status'       => ToolNotificationStatusEnum::PENDING->value,
                            'type'                => ToolFinanceTypeEnum::PACKAGE->value,
                            'category'            => FollowUpTypeEnum::FOLLOW_UP->value,
                        ]);

                        Log::channel('finance')->info('[Generate Payment - Etapa 4.1.4]: FollowUp de reenvio de cobrança para pacote criado com sucesso', [
                            'package_id'          => $package->id,
                            'notify_follow_up_at' => $package_charge_follow_up_date,
                        ]);

                        // Etapa 4.1.4: Criar o FollowUp de vencimento para o pacote
                        FollowUp::create([
                            'user_id'             => $user->id,
                            'patient_id'          => $package->patient_id,
                            'package_id'          => $package->id,
                            'finance_id'          => null,
                            'appointment_id'      => null,
                            'notify_follow_up_at' => $package_payment_due_datetime,
                            'notify_status'       => ToolNotificationStatusEnum::PENDING->value,
                            'type'                => ToolFinanceTypeEnum::PACKAGE->value,
                            'category'            => FollowUpTypeEnum::CHARGE_DUE_DATE->value,
                        ]);

                        Log::channel('finance')->info('[Generate Payment - Etapa 4.1.4]: FollowUp de vencimento para pacote criado com sucesso', [
                            'package_id'          => $package->id,
                            'notify_follow_up_at' => $package_payment_due_datetime,
                        ]);

                    } else {
                        $package = Package::where('id', $validated['package_id'])->first();

                        if (!$package) {
                            Log::channel('finance')->error('[Generate Payment - Etapa 4.1.2]: Pacote não encontrado', [
                                'package_id' => $validated['package_id'],
                            ]);

                            throw new \Exception('[Generate Payment - Etapa 4.1.2]: Pacote não encontrado');

                        }

                        Log::channel('finance')->info('[Generate Payment - Etapa 4.1.2]: Pacote encontrado', [
                            'package_id' => $package->id,
                        ]);

                        $package_payment_date          = Carbon::parse($validated['package_payment_datetime'])->format('Y-m-d H:i');
                        $package_notify_payment_at     = Carbon::parse($validated['package_payment_datetime'])->format('Y-m-d H:i');
                        $package_charge_follow_up_date = Carbon::parse($validated['package_charge_follow_up_date'])->format('Y-m-d H:i');
                        $package_payment_due_datetime  = Carbon::parse($validated['package_payment_due_datetime'])->format('Y-m-d H:i');

                        Log::channel('finance')->info('[Generate Payment - Etapa 4.1.2]: Configurações para pagamento de pacote definidas', [
                            'Data do pagamento'  => $package_payment_date,
                            'Data do lembrete'   => $package_notify_payment_at,
                            'Data do follow up'  => $package_charge_follow_up_date,
                            'Data de vencimento' => $package_payment_due_datetime,
                        ]);

                        // Etapa 4.1.3: Verifica se o FollowUp para o pacote já existe
                        $followUp = FollowUp::where('package_id', $package->id)->first();

                        // Se o FollowUp não existir, criar um novo
                        if (!$followUp) {
                            Log::channel('finance')->info('[Generate Payment - Etapa 4.1.3]: Criando o FollowUp para o pacote', [
                                'notify_follow_up_at' => $package_charge_follow_up_date,
                                'notify_status'       => ToolNotificationStatusEnum::PENDING->value,
                                'type'                => ToolFinanceTypeEnum::PACKAGE->value,
                            ]);

                            // Follow up reenvio de cobrança
                            FollowUp::create([
                                'user_id'             => $user->id,
                                'patient_id'          => $package->patient_id,
                                'package_id'          => $package->id,
                                'finance_id'          => null,
                                'appointment_id'      => null,
                                'notify_follow_up_at' => $package_charge_follow_up_date,
                                'notify_status'       => ToolNotificationStatusEnum::PENDING->value,
                                'type'                => ToolFinanceTypeEnum::PACKAGE->value,
                                'category'            => FollowUpTypeEnum::FOLLOW_UP->value,
                            ]);

                            Log::channel('finance')->info('[Generate Payment - Etapa 4.1.3]: FollowUp de reenvio de cobrança para pacote criado com sucesso', [
                                'package_id'          => $package->id,
                                'notify_follow_up_at' => $package_charge_follow_up_date,
                            ]);

                            // Follow up vencimento
                            FollowUp::create([
                                'user_id'             => $user->id,
                                'patient_id'          => $package->patient_id,
                                'package_id'          => $package->id,
                                'finance_id'          => null,
                                'appointment_id'      => null,
                                'notify_follow_up_at' => $package_payment_due_datetime,
                                'notify_status'       => ToolNotificationStatusEnum::PENDING->value,
                                'type'                => ToolFinanceTypeEnum::PACKAGE->value,
                                'category'            => FollowUpTypeEnum::CHARGE_DUE_DATE->value,
                            ]);

                            Log::channel('finance')->info('[Generate Payment - Etapa 4.1.3]: FollowUp de vencimento para pacote criado com sucesso', [
                                'package_id'          => $package->id,
                                'notify_follow_up_at' => $package_charge_follow_up_date,
                            ]);
                        }
                    }

                    // Etapa 5: Processa cada agendamento para lançar os registros financeiros
                    Log::channel('finance')->info('[Generate Payment - Etapa 5]: Iniciando o processamento de cada agendamento para lançar os registros financeiros');
                    $index = 1;

                    foreach ($validated['appointments'] as $appointment) {
                        $appointmentData = Appointment::find($appointment['id']);

                        // Etapa 5.1: Verifica se o agendamento existe
                        if (!$appointmentData) {
                            Log::channel('finance')->error('[Generate Payment - Etapa 5.1.' . $index . ']: Agendamento não encontrado', [
                                'appointment_id' => $appointment['id'],
                            ]);

                            throw new \Exception('[Generate Payment - Etapa 5.1.' . $index . ']: Agendamento não encontrado');

                        }

                        // Etapa 5.2: Atualiza o tipo do agendamento para pacote
                        $appointmentData->type = $type;
                        $appointmentData->save();

                        Log::channel('finance')->info('[Generate Payment - Etapa 5.2.' . $index . ']: Agendamento atualizado para tipo pacote', [
                            'appointment_id' => $appointmentData->id,
                        ]);

                        // Etapa 5.3: Cria o registro financeiro
                        $financeData = [
                            'user_id'            => $user->id,
                            'patient_id'         => $validated['patient_id'],
                            'appointment_id'     => $appointmentData->id,
                            'date'               => $appointmentData->date,
                            'paid_at'            => null,
                            'description'        => "Sessão do dia {$appointmentData->date}",
                            'value'              => $appointmentData->value,
                            'payment_recurrence' => $payment_recurrence,
                            'recurrence'         => $payment_recurrence,
                            'automatic_reminder' => true,
                            'notify_payment_at'  => $package_notify_payment_at,
                            'charge_due_date'    => $package_payment_due_datetime,
                            'type'               => $type,
                        ];

                        $finance = Finance::create($financeData);

                        Log::channel('finance')->info('[Generate Payment - Etapa 5.3.' . $index . ']: Registro financeiro ' . $index . ' de ' . count($validated['appointments']) . ' criado com sucesso', [
                            'finance_id' => $finance->id,
                        ]);

                        // Etapa 5.4: Criar/Atualizar o relacionamento entre o pacote e o agendamento.
                        // Se o pacote foi criado nesse método, criar o relacionamento.
                        // Se o pacote já existe, atualizar o relacionamento.
                        if ($validated['create_package']) {
                            PackageAppointment::create([
                                'user_id'        => $user->id,
                                'package_id'     => $package->id,
                                'appointment_id' => $appointmentData->id,
                                'finance_id'     => $finance->id,
                            ]);

                            Log::channel('finance')->info('[Generate Payment - Etapa 5.4.' . $index . ']: Relacionamento entre pacote e agendamento criado', [
                                'package_id'     => $package->id,
                                'appointment_id' => $appointmentData->id,
                                'finance_id'     => $finance->id,
                            ]);
                        } else {
                            PackageAppointment::where('package_id', $package->id)
                                ->where('appointment_id', $appointmentData->id)
                                ->update([
                                    'finance_id' => $finance->id,
                                ]);

                            Log::channel('finance')->info('[Generate Payment - Etapa 5.4.' . $index . ']: Relacionamento entre pacote e agendamento atualizado', [
                                'package_id'     => $package->id,
                                'appointment_id' => $appointmentData->id,
                                'finance_id'     => $finance->id,
                            ]);
                        }

                        $index++;
                    }

                    // Etapa 6: Finaliza a sincronização do pacote com o financeiro
                    $package->sync_with_finance = true;
                    $package->automatic_billing = true;
                    $package->notify_payment_at = $package_notify_payment_at;
                    $package->notified          = ToolNotificationStatusEnum::PENDING->value;
                    $package->charge_due_date   = $package_payment_due_datetime;
                    $package->save();

                    Log::channel('finance')->info('[Generate Payment - Etapa 6]: Pacote agora está sincronizado com o financeiro', [
                        'package_id' => $package->id,
                    ]);

                    break;
                case ToolFinanceTypeEnum::INDIVIDUAL->value:
                    $type               = AppointmentTypeEnum::INDIVIDUAL->value;
                    $payment_recurrence = ToolFinancePaymentRecurrence::APPOINTMENT->value;

                    Log::channel('finance')->info('[Generate Payment - Etapa 4.1]: Usuário selecionou o tipo "INDIVIDUAL". Iniciando a configuração das datas para os pagamentos individuais', [
                        'type'               => $type,
                        'payment_recurrence' => $payment_recurrence,
                    ]);

                    // Etapa 5: Processa cada agendamento para lançar os registros financeiros
                    Log::channel('finance')->info('[Generate Payment - Etapa 5]: Iniciando o processamento de cada agendamento para lançar os registros financeiros');
                    $index = 1;

                    foreach ($validated['appointments'] as $appointment) {
                        $appointmentData = Appointment::find($appointment['id']);

                        // Etapa 5.1: Verifica se o agendamento existe
                        if (!$appointmentData) {
                            Log::channel('finance')->error('[Generate Payment - Etapa 5.1.' . $index . ']: Agendamento não encontrado', [
                                'appointment_id' => $appointment['id'],
                            ]);

                            throw new \Exception('[Generate Payment - Etapa 5.1.' . $index . ']: Agendamento não encontrado');

                        }

                        Log::channel('finance')->info('[Generate Payment - Etapa 5.1.' . $index . ']: Agendamento encontrado', [
                            'appointment_id' => $appointmentData->id,
                        ]);

                        // Etapa 5.2: Atualiza o tipo do agendamento para pacote
                        $appointmentData->type = $type;
                        $appointmentData->save();

                        Log::channel('finance')->info('[Generate Payment - Etapa 5.2.' . $index . ']: Agendamento atualizado para tipo pacote', [
                            'appointment_id' => $appointmentData->id,
                        ]);

                        // Etapa 5.3: Define as datas de pagamento e descrição do registro financeiro
                        $notify_payment_at     = Carbon::parse($appointment['payment_datetime'])->format('Y-m-d H:i');
                        $charge_follow_up_date = Carbon::parse($appointment['charge_follow_up_datetime'])->format('Y-m-d H:i');
                        $charge_due_date       = Carbon::parse($appointment['payment_due_datetime'])->format('Y-m-d H:i');
                        $formatted_date        = Carbon::parse($appointmentData->date)->format('d/m/Y');
                        $description           = "Sessão do dia {$formatted_date}";

                        // Etapa 5.4: Cria o registro financeiro
                        $financeData = [
                            'user_id'            => $user->id,
                            'patient_id'         => $validated['patient_id'],
                            'appointment_id'     => $appointmentData->id,
                            'date'               => $appointmentData->date,
                            'paid_at'            => null,
                            'description'        => $description,
                            'value'              => $appointmentData->value,
                            'payment_recurrence' => $payment_recurrence,
                            'recurrence'         => $payment_recurrence,
                            'automatic_reminder' => true,
                            'notify_payment_at'  => $notify_payment_at,
                            'charge_due_date'    => $charge_due_date,
                            'type'               => $type,
                        ];

                        Log::channel('finance')->info('[Generate Payment - Etapa 5.4.' . $index . ']: Registro financeiro ' . $index . ' de ' . count($validated['appointments']) . ' gerado com sucesso', [
                            'data' => $financeData,
                        ]);

                        $finance = Finance::create($financeData);

                        Log::channel('finance')->info('[Generate Payment - Etapa 5.3.' . $index . ']: Registro financeiro ' . $index . ' de ' . count($validated['appointments']) . ' criado com sucesso', [
                            'finance_id' => $finance->id,
                        ]);

                        // Etapa 5.5: Criar os follow ups
                        FollowUp::create([
                            'user_id'             => $user->id,
                            'patient_id'          => $validated['patient_id'],
                            'package_id'          => null,
                            'finance_id'          => $finance->id,
                            'appointment_id'      => $appointmentData->id,
                            'notify_follow_up_at' => $charge_follow_up_date,
                            'notify_status'       => ToolNotificationStatusEnum::PENDING->value,
                            'type'                => $type,
                            'category'            => FollowUpTypeEnum::FOLLOW_UP->value,
                        ]);

                        Log::channel('finance')->info('[Generate Payment - Etapa 5.5.' . $index . ']: Follow up de reenvio de cobrança para o agendamento ' . $index . ' de ' . count($validated['appointments']) . ' criado com sucesso', [
                            'finance_id'          => $finance->id,
                            'appointment_id'      => $appointmentData->id,
                            'notify_follow_up_at' => $charge_follow_up_date,
                        ]);

                        // Follow up vencimento
                        FollowUp::create([
                            'user_id'             => $user->id,
                            'patient_id'          => $validated['patient_id'],
                            'package_id'          => null,
                            'finance_id'          => $finance->id,
                            'appointment_id'      => $appointmentData->id,
                            'notify_follow_up_at' => $charge_due_date,
                            'notify_status'       => ToolNotificationStatusEnum::PENDING->value,
                            'type'                => $type,
                            'category'            => FollowUpTypeEnum::CHARGE_DUE_DATE->value,
                        ]);

                        Log::channel('finance')->info('[Generate Payment - Etapa 5.5.' . $index . ']: Follow up de vencimento para o agendamento ' . $index . ' de ' . count($validated['appointments']) . ' criado com sucesso', [
                            'finance_id'          => $finance->id,
                            'appointment_id'      => $appointmentData->id,
                            'notify_follow_up_at' => $charge_due_date,
                        ]);

                        $index++;
                    }

                    break;
            }

            DB::commit();
            Log::channel('finance')->info('Transação concluída com sucesso');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::channel('finance')->error('Erro ao gerar pagamento', [
                'error' => $e->getMessage(),
                'line'  => $e->getLine(),
                'file'  => $e->getFile(),
            ]);

            return redirect()->back()->withErrors(['message' => 'Erro ao gerar pagamento: ' . $e->getMessage()], 'error');
        }
    }

    public function destroyPayment(Finance $payment)
    {
        try {
            $payment->delete();

            $this->cleanCache();

            return redirect()->back()->with('success', 'Pagamento deletado com sucesso');
        } catch (\Exception $e) {
            Log::error('Erro ao deletar pagamento: ' . $e->getMessage());

            return redirect()->back()->with('error', 'Erro ao deletar pagamento: ' . $e->getMessage());
        }
    }

    public function cleanCache()
    {
        $this->forgetCache($this->getCacheKeyUserWithPatientsAndFinances($this->user_id));
        $this->forgetCache($this->getCacheKeyPendingPaymentsPatientProcessPaymentProof($this->user_id));
        $this->forgetCache($this->getCacheKeyPendingPaymentsForProof($this->user_id));
    }
}
