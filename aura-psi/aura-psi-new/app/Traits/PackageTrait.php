<?php

namespace App\Traits;

use App\Enums\Tools\Appointments\{AppointmentStatusEnum};
use App\Enums\Tools\Notifications\ToolNotificationStatusEnum;
use App\Models\{Appointment, Package, PackageAppointment};
use App\Services\Tools\Notification\NotificationService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Log;

trait PackageTrait
{
    use ChekPaymentRemindersTrait;
    /**
     * @param Package $package Package model with patient relation loaded
     * @param Appointment $appointment
     */
    public function removeSessionFromPackage(Package $package, Appointment $appointment)
    {
        try {

            // Busca e remove o relacionamento
            $packageAppointment = PackageAppointment::where('appointment_id', $appointment->id)->firstOrFail();
            $packageAppointment->delete();

            // Calcula novo total_price
            $newTotalPrice = max(0, $package->total_price - $appointment->value);

            // Conta appointments ativos
            $appointmentCount = $package->appointments()
                ->where('status', '!=', AppointmentStatusEnum::CANCELLED->value)
                ->count();

            // Define a descrição base
            $description = $this->getPackageDescription($package, $appointmentCount);

            $notified = $newTotalPrice <= 0 ?
                AppointmentStatusEnum::CANCELLED->value :
                AppointmentStatusEnum::PENDING->value;

            // Atualiza o pacote uma única vez
            $package->update([
                'total_price' => $newTotalPrice,
                'description' => $description,
                'notified'    => $notified,
            ]);
        } catch (\Exception $e) {
            Log::channel('packages')->error('Erro ao remover sessão do pacote', [
                'error'          => $e->getMessage(),
                'package_id'     => $package->id,
                'appointment_id' => $appointment->id,
                'stack_trace'    => $e->getTraceAsString(),
            ]);

            throw $e;
        }
    }

    /**
     * @param Package $package Package model with patient relation loaded
     * @param Appointment $appointment
     */
    public function cancelAppointmentFromPackage(Package $package, Appointment $appointment)
    {
        try {
            // Conta appointments ativos (excluindo o que será cancelado)
            $appointmentCount = $package->appointments()
                ->where('status', '!=', AppointmentStatusEnum::CANCELLED->value)
                ->where('appointments.id', '!=', $appointment->id) // Especifica a tabela appointments
                ->count();

            // Calcula novo valor total
            $appointmentValue = $appointment->value ?? $appointment->patient->settings->value;
            $totalPrice       = max(0, $package->total_price - $appointmentValue);

            // Define status do pacote
            $notified = $totalPrice <= 0 ?
                AppointmentStatusEnum::CANCELLED->value :
                $package->notified;

            // Define descrição
            $description = $this->getPackageDescription($package, $appointmentCount);

            // Atualiza o pacote
            $package->update([
                'total_price' => $totalPrice,
                'description' => $description,
                'notified'    => $notified,
            ]);
        } catch (\Exception $e) {
            Log::channel('packages')->error('Erro ao cancelar sessão no pacote', [
                'error'          => $e->getMessage(),
                'package_id'     => $package->id,
                'appointment_id' => $appointment->id,
                'stack_trace'    => $e->getTraceAsString(),
            ]);

            throw $e;
        }
    }

    /**
     * @param Package $package Package model with patient relation loaded
     * @param Appointment $appointment
     */
    public function addSessionToPackage(Package $package, Appointment $appointment, bool $isRescheduled = false)
    {
        try {

            // Força refresh do appointment e package para garantir status atualizado
            $appointment->refresh();
            $package->refresh();

            // Calcula valor da sessão
            $appointmentValue = $appointment->value ?? $appointment->patient->settings->value;

            // Busca TODAS as sessões não canceladas
            $activeAppointments = $package->appointments()
                ->where('status', '!=', AppointmentStatusEnum::CANCELLED->value)
                ->get();

            // Calcula o valor total das sessões ativas
            $appointmentCount = $activeAppointments->count();
            $rescheduleData   = [];

            if ($appointmentCount > 0) {
                $totalPrice = $package->total_price + $appointmentValue;
            } else {
                $totalPrice = $appointmentValue;
            }

            if (!$isRescheduled) {
                $rescheduleData['total_price'] = $totalPrice;
            }

            // Define descrição
            $description = $this->getPackageDescription($package, $appointmentCount);

            $rescheduleData['description'] = $description;
            $rescheduleData['notified']    = AppointmentStatusEnum::PENDING->value;

            // Atualiza o pacote
            $package->update($rescheduleData);
        } catch (\Exception $e) {
            Log::channel('packages')->error('Erro ao adicionar sessão ao pacote', [
                'error'          => $e->getMessage(),
                'package_id'     => $package->id,
                'appointment_id' => $appointment->id,
                'stack_trace'    => $e->getTraceAsString(),
            ]);

            throw $e;
        }
    }

    private function getPackageDescription(Package $package, int $activeCount): string
    {
        if ($activeCount > 0) {
            $text = ($activeCount === 1) ? 'sessão' : 'sessões';

            return "Pacote com {$activeCount} {$text}";
        }

        // Se não há sessões ativas, todas foram canceladas
        // Pegamos o total de sessões do pacote
        $totalSessions = $package->appointments()->count();

        $text = ($totalSessions === 1) ? 'sessão cancelada' : 'sessões canceladas';

        return "Pacote com {$totalSessions} {$text}";
    }

    /**
     * @param Collection<int, Package> $packages Collection of Package models with patient relation loaded
     * @param bool $manualBilling
     */
    public function processPackagePaymentNotification(Collection $packages, bool $manualBilling = false)
    {
        // Inicializa $package como null para garantir que esteja sempre definido
        $package = null;

        try {

            foreach ($packages as $package) {

                $user    = $package->patient->user;
                $patient = $package->patient;

                $this->dispatchNotifications($user, $patient, null, null, null, $package);

            }

        } catch (\Exception $e) {
            // Se $package estiver definido, atualiza seu status
            if ($package !== null) {
                $package->update(['notified' => ToolNotificationStatusEnum::FAILED->value]);
            }

            Log::channel('package_reminders')->error('Erro no processamento de pacote', [
                'package_id' => $package?->id ?? 'N/A',
                'error'      => $e->getMessage(),
                'trace'      => $e->getTraceAsString(),
            ]);

            // Usa o operador de coalescência nula para evitar erros se $package for null
            $packageDetails = "Detalhes do pacote não disponíveis.\n";

            if ($package !== null) {
                $packageDetails = "- Pacote ID: {$package->id}\n" .
                    "- Nome do Paciente: {$package->patient->name}\n" .
                    "- Nome do Usuário: {$package->patient->user->name}\n" .
                    "- Telefone do Usuário: {$package->patient->user->phone}\n" .
                    "- Data de Pagamento: {$package->payment_date}\n" .
                    "- Notificar em: {$package->notify_payment_at}\n";
            }

            // Obter o ID do pacote de forma segura
            $packageId = ($package !== null) ? $package->id : 'desconhecido';

            NotificationService::notifyAdmins(
                "Erro no processamento do pacote: {$packageId}\n\n" .
                    "Detalhes do erro:\n" .
                    "- Mensagem: {$e->getMessage()}\n" .
                    "- Data/Hora: " . now()->format('d/m/Y H:i:s') . "\n\n" .
                    $packageDetails .
                    "Verifique os logs para mais detalhes."
            );
        }
    }

}
