<?php

namespace App\Http\Controllers\Tools;

use App\Enums\Tools\Appointments\{AppointmentRecurrencePaymentEnum, AppointmentTypeEnum};
use App\Enums\Tools\Finance\{ToolFinanceEnum, ToolFinanceStatusEnum, ToolFinanceTypeEnum};
use App\Enums\Tools\Notifications\{ToolNotificationEnum};
use App\Http\Controllers\Controller;
use App\Http\Requests\FinanceUpdateRequest;
use App\Jobs\SendNotifyWhatsapp;
use App\Models\{Appointment, Finance, Notification};
use App\Models\{Package, PackageAppointment};
use App\Models\Patients\Patient;
use App\Services\Patients\PatientServiceInterface;
use App\Services\Tools\Finance\FinanceServiceInterface;
use App\Services\Tools\Notification\NotificationService;
use App\Services\User\UserServiceInterface;
use Illuminate\Http\Request;
use Illuminate\Support\{Carbon, Collection};
use Illuminate\Support\Facades\{Auth, Log};
use Inertia\Inertia;

class FinanceController extends Controller
{
    public function __construct(
        protected UserServiceInterface $userService,
        protected FinanceServiceInterface $financeService,
        protected PatientServiceInterface $patientService,
    ) {
    }

    public function index()
    {
        $user         = $this->userService->userWithPatientsAndFinances();
        $startOfMonth = Carbon::now()->startOfMonth();
        $endOfMonth   = Carbon::now()->endOfMonth();

        // Total recebido
        $thisMonthPaidPayments = Finance::with(['patient'])
            ->where('user_id', $user->id)
            ->where('type', ToolFinanceTypeEnum::INDIVIDUAL->value)
            ->where('status', ToolFinanceStatusEnum::PAID->value)
            ->whereBetween('date', [$startOfMonth, $endOfMonth])
            ->sum('value');

        // Total pendente
        $thisMonthPendingPayments = Finance::with(['patient'])
            ->where('user_id', $user->id)
            ->where('type', ToolFinanceTypeEnum::INDIVIDUAL->value)
            ->where('status', ToolFinanceStatusEnum::PENDING->value)
            ->whereBetween('date', [$startOfMonth, $endOfMonth])
            ->sum('value');

        $thisMonthPendingPackagePayments = Package::where('user_id', $user->id)
            ->where('paid', false)
            ->whereBetween('payment_date', [$startOfMonth, $endOfMonth])
            ->sum('total_price');

        // Total pago
        $thisMonthPaidPackagePayments = Package::where('user_id', $user->id)
            ->where('paid', true)
            ->whereBetween('payment_date', [$startOfMonth, $endOfMonth])
            ->sum('total_price');

        $thisMonthPendingPayments += $thisMonthPendingPackagePayments;
        $thisMonthPaidPayments += $thisMonthPaidPackagePayments;

        $limit = 3;

        // PREVIOUS MONTHS
        $startOfInterval = Carbon::now()->subtract('month', $limit)->startOfMonth();
        $endOfInterval   = Carbon::now()->subtract('month', 1)->endOfMonth();

        // Trazer os pagamentos individuais do intervalo
        $previousMonthsIndividualPayments = Finance::where('user_id', $user->id)
            ->where('type', ToolFinanceTypeEnum::INDIVIDUAL->value)
            ->whereBetween('date', [$startOfInterval, $endOfInterval])
            ->get();

        // Trazer os pagamentos por pacote do intervalo
        // Busca os IDs de pacotes que têm pagamentos associados
        $packagesWithPayments = PackageAppointment::where('finance_id', '!=', null)
            ->whereNotNull('package_id')
            ->pluck('package_id')
            ->unique()
            ->toArray();

        //dd($startOfInterval, $endOfInterval);
        $previousMonthsPackagePayments = Package::where('user_id', $user->id)
            ->whereIn('id', $packagesWithPayments)
            ->whereBetween('payment_date', [$startOfInterval, $endOfInterval])
            ->get();

        //dd($previousMonthsPackagePayments);

        // Combine ambos os pagamentos
        $allPayments = $previousMonthsIndividualPayments
            ->merge($previousMonthsPackagePayments) /*@phpstan-ignore-line**/
            ->transform(function ($payment) {
                // Uniformiza a data para facilitar o agrupamento
                if (isset($payment->payment_date)) {
                    $payment->date = $payment->payment_date;
                }

                if (isset($payment->total_price)) {
                    $payment->value = $payment->total_price;
                }

                return $payment;
            })
            ->sortBy('date'); // Ordena pela data

        // Agrupar por mês e calcular o total
        $paymentsByMonth = $allPayments
            ->groupBy(function ($payment) {
                // Agrupa pelo mês por extenso
                return Carbon::parse($payment->date)->translatedFormat('F');
            })
            ->map(function ($monthPayments, $monthName) {
                $firstPaymentDate = Carbon::parse($monthPayments->first()->date);

                // Mapeia o mês e o valor total
                return [
                    'month' => $monthName,
                    'year'  => $firstPaymentDate->year,
                    'value' => $monthPayments->sum('value'), // Soma o total do mês
                ];
            })
            ->values() // Remove as chaves associativas
            ->toArray(); // Converte para array numérico

        // Encontrar a data do primeiro pagamento individual
        $firstIndividualPaymentDate = Finance::where('user_id', $user->id)
            ->where('type', ToolFinanceTypeEnum::INDIVIDUAL->value)
            ->min('date');

        // Encontrar a data do primeiro pagamento por pacote
        $firstPackagePaymentDate = Package::where('user_id', $user->id)
            ->min('payment_date');

        // Determinar a data mais antiga entre ambos
        $earliestPaymentDate = collect([$firstIndividualPaymentDate, $firstPackagePaymentDate])
            ->filter() // Remove valores nulos
            ->min();

        $formattedEarliestPaymentDate = Carbon::parse($earliestPaymentDate)->format('Y-m-d');
        // Contar o total de meses desde o primeiro pagamento até agora (para o botão de "ver histórico dos meses") --> exemplo: +5 meses

        $totalMonthsSinceFirstPayment = $formattedEarliestPaymentDate
            ? Carbon::parse($formattedEarliestPaymentDate)->startOfMonth()->diffInMonths(Carbon::now()->startOfMonth()) - $limit
            : 0;

        $futurePayments = $this->futurePayments(3);

        // dd($allPaymentsThisMonth);

        // Retornar sessões individuais sem pagamentos
        $appointmentsWithoutPayments = Appointment::where('user_id', $user->id)
            ->with('patient')
            ->where('type', '!=', AppointmentTypeEnum::PACKAGE->value)
            ->whereDoesntHave('payment')
            ->get();

        // Agrupar sessões por paciente
        $appointmentsWithoutPayments = $appointmentsWithoutPayments->groupBy(function ($appointment) {
            return $appointment->patient->id;
        })->map(function ($appointments) {
            $patient = $appointments->first()->patient;

            return [
                'patient_id'   => $patient->id,
                'patient_name' => $patient->name,
                'appointments' => $appointments->map(function ($appointment) {
                    return [
                        'id'         => $appointment->id,
                        'date'       => $appointment->date,
                        'start_time' => $appointment->start_time,
                        'value'      => $appointment->value,
                        'patient'    => $appointment->patient,
                    ];
                })->values(),
            ];
        })->values();

        // Retornar pacotes sem pagamentos
        $packagesPendingPayments = Package::where('sync_with_finance', false)->where('user_id', $user->id)->get();

        $packagesWithoutPayments = $packagesPendingPayments->map(function ($package) {

            $patient = $package->patient()->select(['id', 'name'])->first();

            return [
                'id'                => $package->id,
                'title'             => $package->title,
                'description'       => $package->description,
                'payment_date'      => $package->payment_date,
                'notify_payment_at' => $package->notify_payment_at,
                'charge_due_date'   => $package->charge_due_date,
                'patient_id'        => $patient->id,
                'patient_name'      => $patient->name,
                'appointments'      => $package->appointments->map(function ($appointment) {
                    return [
                        'id'         => $appointment->id,
                        'date'       => $appointment->date,
                        'start_time' => $appointment->start_time,
                        'value'      => $appointment->value,
                        'patient'    => $appointment->patient()->select(['id', 'name'])->first(),
                    ];
                })->values(),
            ];
        })->values();

        $patients = $this->patientService->all();

        return Inertia::render('Tools/Finance/Index', [
            'thisMonthPaidPayments'        => $thisMonthPaidPayments,
            'thisMonthPendingPayments'     => $thisMonthPendingPayments,
            'paymentsByMonth'              => $paymentsByMonth,
            'futurePayments'               => $futurePayments['futurePayments'],
            'futurePaymentsShowMoreCount'  => $futurePayments['showMoreCount'],
            'totalMonthsSinceFirstPayment' => $totalMonthsSinceFirstPayment > 0 ? $totalMonthsSinceFirstPayment : 0,
            'report'                       => [
                'total'                 => $user->getTotalFinance(), // Inclui lançamentos futuros
                'paid'                  => $user->getTotalPaid(),
                'pending'               => $user->getTotalPending(), // Inclui lançamentos futuros
                'totalThisMonth'        => $user->getCurrentMonthFinance(),
                'totalThisMonthPaid'    => $user->getCurrentMonthFinance('paid'),
                'totalThisMonthPending' => $user->getCurrentMonthFinance('pending'),
            ],
            'hasAppointments'             => $user->appointments->count() > 0,
            'appointmentsWithoutPayments' => $appointmentsWithoutPayments,
            'packagesWithoutPayments'     => $packagesWithoutPayments,
            'patients'                    => $patients,
        ]);
    }

    /**
     * Retorna os pagamentos futuros
     *
     * @param int $limit
     * @return \Illuminate\Http\Response
     */
    public function futurePayments($limit = null)
    {
        Carbon::setLocale('pt_BR');

        $endOfMonth = Carbon::now()->endOfMonth();

        if (($endOfMonth->diffInDays() * -1) < 4) {
            // Calcular quantos dias faltam para o final do mês
            $daysToEndOfMonth = Carbon::now()->endOfMonth()->diffInDays();

            // Se faltar menos de 24h para o final do mês, adicionar 1 dia
            if (Carbon::now()->endOfDay()->diffInHours() < 24) {
                $daysToEndOfMonth += 1;
            }

            $startOfInterval = Carbon::now()->addDays($daysToEndOfMonth)->startOfDay();
        } else {
            $startOfInterval = Carbon::now()->addMonth()->startOfMonth();
        }

        // PAGAMENTOS INDIVIDUAIS
        $futureInvidivudalPayments = Finance::select(['id', 'user_id', 'value', 'date', 'description', 'status'])
            ->where('user_id', Auth::id())
            ->where('type', ToolFinanceTypeEnum::INDIVIDUAL->value)
            ->where('date', '>=', $startOfInterval)
            ->orderBy('date', 'asc')
            ->get()
            ->map(function ($transaction) {
                // Formata o nome do mês em português
                $transaction->month_name = Carbon::parse($transaction->date)->translatedFormat('F'); /*@phpstan-ignore-line**/
                $transaction->year       = Carbon::parse($transaction->date)->year; /*@phpstan-ignore-line**/

                return $transaction;
            });

        // PAGAMENTOS POR PACOTE
        // Busca os IDs de pacotes que têm pagamentos associados
        $packagesWithPayments = PackageAppointment::where('finance_id', '!=', null)
            ->whereNotNull('package_id')
            ->pluck('package_id')
            ->unique()
            ->toArray();

        // dd($packagesWithPayments);

        // Busca apenas os pacotes futuros que têm pagamentos associados
        $futurePackagePayments = Package::select(['id', 'total_price', 'payment_date', 'title', 'description', 'paid'])
            ->where('user_id', Auth::id())
            ->whereIn('id', $packagesWithPayments)
            ->where('payment_date', '>=', $startOfInterval)
            ->orderBy('payment_date', 'asc')
            ->get()
            ->map(function ($transaction) {
                // Formata o nome do mês em português
                $transaction->month_name = Carbon::parse($transaction->payment_date)->translatedFormat('F'); /*@phpstan-ignore-line**/
                $transaction->year       = Carbon::parse($transaction->payment_date)->year; /*@phpstan-ignore-line**/

                return $transaction;
            });

        // dd($futurePackagePayments);

        // AGRUPA TODOS OS PAGAMENTOS
        $allPayments = $futureInvidivudalPayments
            ->concat($futurePackagePayments)
            ->transform(function ($payment) {
                // Uniformiza a data para facilitar o agrupamento
                if (isset($payment->payment_date)) {
                    $payment->date = $payment->payment_date;
                }

                if (isset($payment->total_price)) {
                    $payment->value = $payment->total_price;
                }

                return $payment;
            })
            ->sortBy('date');

        // AGRUPA TODOS OS PAGAMENTOS POR MÊS
        $futurePaymentsByMonth = $allPayments
            ->groupBy(function ($payment) {
                // Agrupa pelo mês por extenso
                return Carbon::parse($payment->date)->translatedFormat('F');
            })
            ->map(function ($monthPayments, $monthName) {
                $firstPaymentDate = Carbon::parse($monthPayments->first()->date);

                // Mapeia o mês e o valor total
                return [
                    'month' => $monthName,
                    'year'  => $firstPaymentDate->year,
                    'value' => $monthPayments->sum('value'), // Soma o total do mês
                ];
            })
            ->values(); // Remove as chaves associativas

        if ($limit == 'all') {
            $futurePaymentsByMonth = $futurePaymentsByMonth->toArray(); // Converte para array numérico com todos os registros

            /** @phpstan-ignore-next-line */
            return [
                'futurePayments' => $futurePaymentsByMonth,
                'showMoreCount'  => 0,
            ];
        }

        $monthCount            = count($futurePaymentsByMonth) - $limit;
        $futurePaymentsByMonth = $futurePaymentsByMonth->take($limit)->toArray(); // Converte para array numérico com apenas registros limitados

        /** @phpstan-ignore-next-line */
        return [
            'futurePayments' => $futurePaymentsByMonth,
            'showMoreCount'  => $monthCount > 0 ? $monthCount : 0,
        ];
    }

    /**
     * Acessa todos os pagamentos futuros
     *
     * @return \Illuminate\Http\Response
     */
    public function seeAllFuturePayments()
    {
        try {
            $user = Auth::user();

            $startOfInterval = Carbon::now()->endOfMonth();

            // Trazer os pagamentos individuais do intervalo
            $futureIndividualsPayments = Finance::where('user_id', $user->id)
                ->where('type', 'individual')
                ->where('date', '>', $startOfInterval)
                ->get();

            // Trazer os pagamentos por pacote do intervalo
            $futurePackagePayments = Package::where('user_id', $user->id)
                ->where('payment_date', '>', $startOfInterval)
                ->get();

            // Combine ambos os pagamentos
            $allPayments = $futureIndividualsPayments
                ->merge($futurePackagePayments) /*@phpstan-ignore-line**/
                ->transform(function ($payment) {
                    // Uniformiza a data para facilitar o agrupamento
                    if (isset($payment->payment_date)) {
                        $payment->date = $payment->payment_date;
                    }

                    if (isset($payment->total_price)) {
                        $payment->value = $payment->total_price;
                    }

                    return $payment;
                })
                ->sortBy('date');

            $groupedFuturePayements = $allPayments
                ->groupBy(function ($payment) {
                    // Agrupa pelo mês por extenso
                    return Carbon::parse($payment->date)->translatedFormat('F');
                })
                ->map(function ($monthPayments, $monthName) {
                    $pending_payments = 0;
                    $pending_sum      = 0;

                    $firstPaymentDate = Carbon::parse($monthPayments->first()->date);

                    // Itera sobre cada pagamento do grupo
                    foreach ($monthPayments as $payment) {
                        if (
                            (isset($payment->status) && $payment->status === ToolFinanceStatusEnum::PENDING->value) ||
                            (isset($payment->paid) && !$payment->paid)
                        ) {
                            $pending_payments++;
                            $pending_sum += $payment->value ?? ($payment->total_price ?? 0);
                        }
                    }

                    return [
                        'month'          => $monthName,
                        'year'           => $firstPaymentDate->year,
                        'value'          => $monthPayments->sum('value'),
                        'pending_count'  => $pending_payments,
                        'pending_amount' => $pending_sum,
                    ];
                })
                ->values()
                ->toArray();

            /** @phpstan-ignore-next-line */
            return Inertia::render('Tools/Finance/AllFuturePayments', [
                'futurePayments' => $groupedFuturePayements,
                // 'report'          => [
                //     'total'   => $user->getTotalFinance(), // Inclui lançamentos futuros
                //     'paid'    => $user->getTotalPaid(),
                //     'pending' => $user->getTotalPending(), // Inclui lançamentos futuros
                // ],
            ]);
        } catch (\Exception $e) {
            Log::channel('finance')->error('Erro ao gerar histórico de pagamentos: ' . $e->getMessage(), [
                'user_id' => Auth::id(),
                'error'   => $e->getMessage(),
                'file'    => $e->getFile(),
                'line'    => $e->getLine(),
            ]);

            throw $e;
        }
    }

    /**
     * Acessa os pagamentos de um mês específico
     *
     * @param int $month
     * @param int $year
     * @return \Illuminate\Http\Response
     */
    public function seeMonthPayments($month, $year)
    {
        $user = $this->userService->userWithPatientsAndFinances();

        $month = (int) $month;
        $year  = (int) $year;

        // Define o início e o fim do mês baseado no parâmetro
        $startOfMonth = Carbon::createFromDate($year, $month, 1)->startOfMonth();
        $endOfMonth   = Carbon::createFromDate($year, $month, 1)->endOfMonth();

        // Trazer os pagementos individuais do mês atual
        $thisMonthIndividualPayments = Finance::with(['patient', 'appointment', 'followUps'])
            ->where('user_id', $user->id)
            ->where('type', 'individual')
            ->whereBetween('date', [$startOfMonth, $endOfMonth])
            ->orderBy('date', 'ASC')
            ->get();

        // Trazer os pagamentos por pacote do mês atual
        $thisMonthPackagePayments = Package::with(['patient', 'appointments', 'followUps'])
            ->where('user_id', $user->id)
            ->whereBetween('payment_date', [$startOfMonth, $endOfMonth])
            ->orderBy('payment_date', 'ASC')
            ->get();

        // Adiciona a data de pagamento na mesma chave 'date' para unificação
        $allPaymentsThisMonth = $thisMonthIndividualPayments
            ->concat($thisMonthPackagePayments) // Junta os dois coleções
            ->transform(function ($payment) { // Unifica a chave da data
                if (isset($payment->payment_date)) {
                    $payment->date = $payment->payment_date;
                }

                return $payment;
            })
            ->sortBy('date') // Ordena pela chave unificada 'date'
            ->values(); // Redefine os índices

        $paidAmount    = 0.00;
        $pendingAmount = 0.00;

        // Percorre os pagamentos e calcula os valores pagos e pendentes
        foreach ($allPaymentsThisMonth as $payment) {

            if (isset($payment->value)) {
                if ($payment->status === 'paid') {
                    $paidAmount += (float) $payment->value;
                } else {
                    $pendingAmount += (float) $payment->value;
                }
            }

            if (isset($payment->total_price)) {
                if ($payment->paid) {
                    $paidAmount += (float) $payment->total_price;
                } else {
                    $pendingAmount += (float) $payment->total_price;
                }
            }
        }

        // dd($allPaymentsThisMonth);

        /** @phpstan-ignore-next-line */
        return Inertia::render('Tools/Finance/SeeMonth', [
            'month'         => $month,
            'year'          => $year,
            'payments'      => $allPaymentsThisMonth,
            'paidAmount'    => (float) $paidAmount,
            'pendingAmount' => (float) $pendingAmount,
        ]);
    }

    public function paymentHistory()
    {
        try {
            $user = Auth::user();

            $startOfInterval = Carbon::now()->startOfMonth();

            // Trazer os pagamentos individuais do intervalo
            $previousMonthsIndividualPayments = Finance::where('user_id', $user->id)
                ->where('type', 'individual')
                ->where('date', '<', $startOfInterval)
                ->get();

            // Trazer os pagamentos por pacote do intervalo
            $previousMonthsPackagePayments = Package::where('user_id', $user->id)
                ->where('payment_date', '<', $startOfInterval)
                ->get();

            // Combine ambos os pagamentos
            $allPayments = $previousMonthsIndividualPayments
                ->merge($previousMonthsPackagePayments) /*@phpstan-ignore-line**/
                ->transform(function ($payment) {
                    // Uniformiza a data para facilitar o agrupamento
                    if (isset($payment->payment_date)) {
                        $payment->date = $payment->payment_date;
                    }

                    if (isset($payment->total_price)) {
                        $payment->value = $payment->total_price;
                    }

                    return $payment;
                })
                ->sortBy('date');

            // dd(count($previousMonthsIndividualPayments), count($previousMonthsPackagePayments), $allPayments);

            $payment_history = $allPayments
                ->groupBy(function ($payment) {
                    // Agrupa pelo mês por extenso
                    return Carbon::parse($payment->date)->translatedFormat('F');
                })
                ->map(function ($monthPayments, $monthName) {
                    $pending_payments = 0;
                    $pending_sum      = 0;

                    $firstPaymentDate = Carbon::parse($monthPayments->first()->date);

                    // Itera sobre cada pagamento do grupo
                    foreach ($monthPayments as $payment) {
                        if (
                            (isset($payment->status) && $payment->status === ToolFinanceStatusEnum::PENDING->value) ||
                            (isset($payment->paid) && !$payment->paid)
                        ) {
                            $pending_payments++;
                            $pending_sum += $payment->value ?? ($payment->total_price ?? 0);
                        }
                    }

                    return [
                        'month'          => $monthName,
                        'year'           => $firstPaymentDate->year,
                        'value'          => $monthPayments->sum('value'),
                        'pending_count'  => $pending_payments,
                        'pending_amount' => $pending_sum,
                    ];
                })
                ->values()
                ->toArray();

            return Inertia::render('Tools/Finance/PaymentsHistory', [
                'payment_history' => $payment_history,
                // 'report'          => [
                //     'total'   => $user->getTotalFinance(), // Inclui lançamentos futuros
                //     'paid'    => $user->getTotalPaid(),
                //     'pending' => $user->getTotalPending(), // Inclui lançamentos futuros
                // ],
            ]);
        } catch (\Exception $e) {
            Log::channel('finance')->error('Erro ao gerar histórico de pagamentos: ' . $e->getMessage(), [
                'user_id' => Auth::id(),
                'error'   => $e->getMessage(),
                'file'    => $e->getFile(),
                'line'    => $e->getLine(),
            ]);

            throw $e;
        }
    }

    public function show($patient_id)
    {
        $user_id = Auth::id();

        $patient = Patient::query()
            ->with(['finances' => function ($query) use ($patient_id) {
                $query->where('type', ToolFinanceTypeEnum::INDIVIDUAL->value)->where('patient_id', $patient_id);
            }])
            ->where('user_id', $user_id)
            ->findOrFail($patient_id);

        // $finances = $patient->finances()->paginate(10);
        // $finances = Finance::query()
        //     ->where('patient_id', $patient_id)
        //     ->where('type', ToolFinanceTypeEnum::INDIVIDUAL->value)
        //     ->paginate(10);

        $packages = Package::query()->where('patient_id', $patient->id)->orderBy('payment_date', 'ASC')->get();

        //dd($packages);
        return Inertia::render('Tools/Finance/Show', [
            'finances' => $patient->finances()
                ->where('type', ToolFinanceTypeEnum::INDIVIDUAL->value)
                ->paginate(10),
            'packages' => $packages,
            'patient'  => $patient,
            'report'   => [
                'total'   => $patient->getTotalFinance(),
                'paid'    => $patient->getTotalPaid(),
                'pending' => $patient->getTotalPending(),
            ],
        ]);
    }

    public function seePatientFinances($patient_id)
    {
        $patient = Patient::where('user_id', Auth::id())->findOrFail($patient_id);

        $individualPayments = Finance::with(['patient', 'appointment', 'followUps'])
            ->where('user_id', Auth::id())
            ->where('patient_id', $patient_id)
            ->where('type', ToolFinanceTypeEnum::INDIVIDUAL->value)
            ->get();

        $packages = Package::with(['patient', 'followUps'])
            ->where('user_id', Auth::id())
            ->where('patient_id', $patient_id)
            ->orderBy('payment_date', 'ASC')
            ->get();

        // Adiciona a data de pagamento na mesma chave 'date' para unificação
        $allPayments = $individualPayments
            ->concat($packages) // Junta os dois coleções
            ->transform(function ($payment) { // Unifica a chave da data
                if (isset($payment->payment_date)) {
                    $payment->date = $payment->payment_date;
                }

                if (isset($payment->total_price)) {
                    $payment->status = $payment->paid ? 'paid' : 'pending';
                    $payment->type   = 'package';
                }

                return $payment;
            })
            ->sortBy('date') // Ordena pela chave unificada 'date'
            ->values(); // Redefine os índices

        return Inertia::render('Tools/Finance/SeePatientFinances', [
            'finances' => $allPayments,
            'patient'  => $patient,
        ]);
    }

    public function edit($finance_id)
    {
        //$notify = $this->userService->checkIfUserHasToolByKey(ToolNotificationEnum::KEY->value);

        //dd($finance_id);

        $finance = Finance::query()
            ->where('user_id', Auth::id())
            ->where('id', '=', $finance_id)
            ->first();

        if (!$finance) {
            abort(404);
        }

        return Inertia::render('Tools/Finance/Edit', [
            'finance' => $finance,
            'patient' => $finance->patient,
            'notify'  => true,
        ]);
    }

    public function update(Finance $finance, FinanceUpdateRequest $request)
    {
        $this->financeService->update($finance, $request->all());
    }

    public function notify(Request $request)
    {

        $user = Auth::user();

        $appointmentId = $request->input('appointment_id');
        $appointment   = Appointment::select(['id', 'date', 'start_time', 'value'])->find($appointmentId);

        if (!$appointment) {
            return redirect()->back()->withErrors('Sessão não encontrada.');
        }

        $finance = Finance::select(['id', 'payment_recurrence', 'value'])
            ->where('appointment_id', $appointment->id)
            ->first();

        if (!$finance) {
            return redirect()->back()->withErrors('Financeiro não encontrado para o agendamento.');
        }

        $patient = $this->patientService->find($request->input('patient_id'));

        if (!$patient) {
            return redirect()->back()->withErrors('Paciente não encontrado.');
        }

        $messageType = $finance->payment_recurrence == AppointmentRecurrencePaymentEnum::APPOINTMENT->value
            ? AppointmentTypeEnum::INDIVIDUAL->value
            : AppointmentTypeEnum::PACKAGE->value;

        $notification = Notification::select(['whatsapp', 'email', 'message'])
            ->where('user_id', $user->id)
            ->where('type', ToolFinanceEnum::KEY->value)
            ->where('message_type', $messageType)
            ->first();

        if (!$notification) {
            return redirect()->back()->withErrors('Mensagem não encontrada.');
        }

        $message = $this->generateMessage($user, $patient, $appointment, $finance, $messageType, $notification);

        if ($notification->whatsapp) {
            SendNotifyWhatsapp::dispatch(
                user_id: $user->id,
                appointment_id: $appointmentId,
                finance_id: $request->input('id'),
                phone: $patient->phone,
                message: $message,
                patient_id: $patient->id
            );
        }

        // Enviar email se necessário (descomentado conforme necessidade)
        // if ($notification->email) {
        //     SendReminderAppointmentEmail::dispatch(...);
        // }
    }

    private function generateMessage($user, $patient, $appointment, $finance, $messageType, $notification)
    {
        if ($messageType == AppointmentTypeEnum::INDIVIDUAL->value) {
            return NotificationService::FinanceMessage(
                user_id: $user->id,
                patient_name: $patient->name,
                name: $user->name,
                date: $appointment->date,
                start_time: $appointment->start_time,
                value: $finance->value,
                notification: $notification
            );
        }

        if ($messageType == AppointmentTypeEnum::PACKAGE->value) {
            $finances = Finance::select(['id', 'user_id', 'patient_id', 'appointment_id', 'date', 'value', 'payment_recurrence'])
                ->with(['appointment:id,date,value,start_time,presence'])
                ->where('payment_recurrence', AppointmentTypeEnum::PACKAGE->value)
                ->where('user_id', $user->id)
                ->where('patient_id', $patient->id)
                ->where('status', ToolFinanceStatusEnum::PENDING->value)
                ->whereHas('appointment', fn ($query) => $query->where('presence', true))
                ->get();

            $groupedPayments = $finances->groupBy(fn ($finance) => AppointmentTypeEnum::PACKAGE->value);
            $dates           = $groupedPayments[AppointmentTypeEnum::PACKAGE->value]->map(fn ($finance) => Carbon::parse($finance->appointment->date)->format('d/m/Y') . ' ' . $finance->appointment->start_time);

            // Converte $dates de Collection para array
            $datesArray = $dates->toArray();

            $appointmentPackageTotalValue = $groupedPayments[AppointmentTypeEnum::PACKAGE->value]->sum('appointment.value');

            return NotificationService::FinancePackageMessage(
                user_id: $user->id,
                patient_name: $patient->name,
                name: $user->name,
                dates: $datesArray,
                notification: $notification,
                appointment_package_value: $appointmentPackageTotalValue
            );
        }

        return null;
    }

    public function updateStatus($payment_id, Request $request)
    {

        $payment = Finance::find($payment_id);
        $this->financeService->updatePaymentStatus($payment, $request->all());
    }

    public function updateDigitsValuesVisibility(Request $request)
    {
        $data = [
            'user_id'            => $request->user()->id,
            'show_digits_values' => $request->input('show_digits_values'),
        ];

        $this->financeService->updateDigitsValuesVisibility($data);
        // $user = $request->user();
        // $user->show_digits_values = $request->input('show_digits_values');
        // $user->update();
    }

    public function updatePayment(Request $request)
    {
        $this->financeService->updatePayment($request);
    }

    public function destroyPayment(Finance $payment)
    {
        $this->financeService->destroyPayment($payment);
    }

    public function generatePayment(Request $request)
    {
        $this->financeService->generatePayment($request);
    }
}
