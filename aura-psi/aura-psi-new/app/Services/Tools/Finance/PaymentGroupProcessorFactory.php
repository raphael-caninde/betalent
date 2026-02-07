<?php

namespace App\Services\Tools\Finance;

use App\Contracts\Tools\Finance\PaymentGroupProcessorInterface;
use App\Models\Patients\PatientPaymentSetting;
use App\Services\Tools\Finance\PaymentGroupProcessors\{
    MonthlyFeeProcessor,
    PackageAppointmentsProcessor,
    SessionPaymentProcessor
};
use InvalidArgumentException;

/**
 * Factory for creating payment group processors
 * Implements Factory Pattern for processor selection
 */
class PaymentGroupProcessorFactory
{
    /**
     * @var array<PaymentGroupProcessorInterface>
     */
    private array $processors;

    public function __construct()
    {
        $this->processors = [
            new SessionPaymentProcessor(),
            new MonthlyFeeProcessor(),
            new PackageAppointmentsProcessor(),
        ];
    }

    /**
     * Create the appropriate processor for the given payment setting
     */
    public function createProcessor(PatientPaymentSetting $paymentSetting): PaymentGroupProcessorInterface
    {
        foreach ($this->processors as $processor) {
            if ($processor->canProcess($paymentSetting)) {
                return $processor;
            }
        }

        throw new InvalidArgumentException(
            "No processor found for recurrence type: {$paymentSetting->recurrence}"
        );
    }

    /**
     * Get all available processors
     */
    public function getAllProcessors(): array
    {
        return $this->processors;
    }

    /**
     * Register a new processor
     */
    public function registerProcessor(PaymentGroupProcessorInterface $processor): void
    {
        $this->processors[] = $processor;
    }
}
