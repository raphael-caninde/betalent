<?php

namespace App\Jobs;

use App\Enums\Tools\Appointments\AppointmentTypeEnum;
use App\Enums\Tools\Finance\{ToolFinancePaymentRecurrence, ToolFinanceTypeEnum};
use App\Models\{Appointment, Finance, Package, PackageAppointment};
use Carbon\Carbon;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\{Queueable};
use Illuminate\Support\Facades\{DB, Log};

class SynchWithFinanceOnCreateAppointmentJob implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public array $appointment,
        public bool $automaticBilling,
        public ?string $billingType,
        public ?string $billingAt,
        public int $patientId,
        public Appointment $appointmentCreated,
        public int $userId,
        public ?Package $package,
        public bool $synchronizeWithFinance,
        public float $value
    ) {
    }

    public function handle(): void
    {

        try {

            $finance = null;

            if ($this->synchronizeWithFinance) {
                $notifyPaymentAt   = $this->appointment['notify_payment_at'];
                $paymentRecurrence = ToolFinancePaymentRecurrence::APPOINTMENT->value;

                if ($this->automaticBilling) {
                    if ($this->billingType === ToolFinanceTypeEnum::PACKAGE->value) {
                        $notifyPaymentAt   = $this->billingAt;
                        $paymentRecurrence = ToolFinanceTypeEnum::PACKAGE->value;
                    }

                    $notifyPaymentAt = Carbon::parse($notifyPaymentAt)->format('Y-m-d H:i');
                }

                $appointmentDateFormatted = Carbon::parse($this->appointment['appointment_date'])->format('d/m/Y');

                $data = [
                    'user_id'            => $this->userId,
                    'patient_id'         => $this->patientId,
                    'appointment_id'     => $this->appointmentCreated->id,
                    'date'               => $this->appointment['appointment_date'],
                    'paid_at'            => null,
                    'description'        => "Sessão do dia {$appointmentDateFormatted}",
                    'value'              => $this->value,
                    'payment_recurrence' => $paymentRecurrence,
                    'recurrence'         => $this->appointmentCreated->recurrence,
                    'automatic_reminder' => $this->automaticBilling,
                    'notify_payment_at'  => $notifyPaymentAt,
                    'type'               => $this->billingType === ToolFinanceTypeEnum::PACKAGE->value
                        ? AppointmentTypeEnum::PACKAGE->value
                        : AppointmentTypeEnum::INDIVIDUAL->value,
                ];

                $finance = Finance::create($data);
            }

            if ($this->billingType === ToolFinanceTypeEnum::PACKAGE->value && $finance) {
                PackageAppointment::create([
                    'package_id'     => $this->package->id,
                    'appointment_id' => $this->appointmentCreated->id,
                    'finance_id'     => $finance->id,
                    'user_id'        => $this->userId,
                ]);
            }

            DB::commit(); // Confirma a transação

        } catch (\Exception $exception) {
            DB::rollBack(); // Reverte a transação em caso de erro
            Log::error($exception->getMessage());
        }
        $finance = null;

    }
}
