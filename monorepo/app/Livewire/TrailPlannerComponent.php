<?php

namespace App\Livewire;

use App\Enums\CompositionTypeEnum;
use App\Enums\TicketGateway;
use App\Filament\Resources\Forms\FinancialAccountForm;
use App\Jobs\GenerateTicketsJob;
use App\Models\Client;
use App\Models\Company;
use App\Models\Composition;
use App\Models\CompositionTrail;
use App\Models\TicketPlanner;
use App\Models\TicketType;
use App\Models\Trail;
use App\Services\Asaas\AsaasServiceContract;
use App\Services\Client\ClientServiceContract;
use App\Traits\Masks;
use App\Traits\Money as MoneyTrait;
use Carbon\Carbon;
use Filament\Actions\Action;
use Filament\Actions\Concerns\InteractsWithActions;
use Filament\Actions\Contracts\HasActions;
use Filament\Forms\Components\Actions as FormActions;
use Filament\Forms\Components\Actions\Action as FormAction;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\Grid;
use Filament\Forms\Components\Group;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Section as FormSection;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Concerns\InteractsWithForms;
use Filament\Forms\Contracts\HasForms;
use Filament\Forms\Form;
use Filament\Forms\Get;
use Filament\Infolists\Components\Section;
use Filament\Infolists\Components\TextEntry;
use Filament\Infolists\Components\TextEntry\TextEntrySize;
use Filament\Infolists\Concerns\InteractsWithInfolists;
use Filament\Infolists\Contracts\HasInfolists;
use Filament\Infolists\Infolist;
use Filament\Notifications\Notification;
use Filament\Support\Enums\FontWeight;
use Filament\Support\Enums\VerticalAlignment;
use Filament\Tables\Actions\Action as TableAction;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Concerns\InteractsWithTable;
use Filament\Tables\Contracts\HasTable;
use Filament\Tables\Table;
use Illuminate\Support\Arr;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Number;
use Leandrocfe\FilamentPtbrFormFields\Money;
use Livewire\Attributes\On;
use Livewire\Component;
use Throwable;

class TrailPlannerComponent extends Component implements HasForms, HasInfolists, HasActions, HasTable
{
    use InteractsWithActions;
    use InteractsWithForms;
    use InteractsWithInfolists;
    use InteractsWithTable;
    use MoneyTrait;

    public array $data = [];

    public ?Trail $record;

    private AsaasServiceContract $asaasService;
    private array $checks;
    private ClientServiceContract $clientService;
    public array $dataTax;
    public array $dataComposition;

    public function mount(
        AsaasServiceContract $asaasServiceContract,
        ClientServiceContract $clientServiceContract
    ): void {
        $this->asaasService = $asaasServiceContract;
        $this->clientService = $clientServiceContract;

        $this->checks = [
            'compositions_wallet' => false,
            'company_wallet' => false,
        ];

        $this->setData(true);

        $this->createDefaultCompositions();

        $this->updateCountPaymentMethods();

        $this->getComposition();
    }

    private function createDefaultCompositions(): void
    {
        if (! CompositionTrail::where('trail_id', $this->record->id)->exists()) {
            $this->setInternalTaxComposition();
            $this->setInternalComposition();
        }
    }

    private function setInternalTaxComposition(): void
    {
        $trilhaCpf = Composition::where('cpf', config('trail.trail_data.cnpj'))->first()->cpf;

        $data = [
            'cnpj' => $trilhaCpf,
        ];

        $this->handleComposition($data, CompositionTypeEnum::INTERNAL->value, $this->record->trail_tax);
    }

    private function setInternalComposition(): void
    {
        $trilhaCpf = Composition::where('cpf', config('trail.trail_data.cnpj'))->first()->cpf;

        $data = [
            'cnpj' => $trilhaCpf,
        ];

        $this->handleComposition($data, CompositionTypeEnum::INTERNAL->value);
    }

    private function handleComposition(array $data, string $type, ?float $value = null): void
    {
        $composition = Composition::where('cpf', $data['cnpj'])
            ->where('type', $type)?->first();

        if (! $composition) {
            $composition = Composition::create([
                'name' => $data['name'],
                'cpf' => $data['cnpj'],
                'email' => $data['email'],
                'phone' => $data['phone'],
                'type' => $type,
                'transfer_data' => '{}'
            ]);
        }

        $monthlyValue = 0;

        if ($value) {
            $monthlyValue = $value;
        }

        $compositionTrail = CompositionTrail::where('composition_id', $composition->id)
            ->where('trail_id', $this->record->id)
            ->where('monthly_value', $monthlyValue)
            ->first();

        if (! $compositionTrail) {
            CompositionTrail::create([
                'composition_id' => $composition->id,
                'trail_id' => $this->record->id,
                'monthly_value' => $monthlyValue
            ]);
        }
    }

    public function init(): void
    {
        $this->dispatch('open-modal', id: 'background-process');
        $this->handleWallets();
    }

    protected function getForms(): array
    {
        return [
            'compositionForm',
            'installmentForm',
        ];
    }

    public function table(Table $table): Table
    {
        $tableQuery = TicketPlanner::where('trail_id', $this->record->id);

        return $table
            ->query($tableQuery)
            ->columns([
                TextColumn::make('ticketType.description')
                    ->label('Tipo')
                    ->badge()
                    ->color(function ($state) {
                        return match ($state) {
                            'Reforços' => 'warning',
                            'Parcela' => 'primary',
                            'Ato' => 'info',
                        };
                    })
                    ->sortable(),
                TextColumn::make('due_date')
                    ->label('Vencimento')
                    ->date('d/m/Y')
                    ->sortable(),
                TextColumn::make('value')
                    ->label('Valor')
                    ->numeric()
                    ->prefix('R$ ')
                    ->sortable()
            ])
            ->defaultSort('due_date')
            ->actions([
                TableAction::make('duplicate')
                    ->label('Duplicar')
                    ->button()
                    ->color('info')
                    ->visible(function (TableAction $action) {
                        return $action->getRecord()->ticket_type_id == 1;
                    })
                    ->action(function (TicketPlanner $record): void {
                        TicketPlanner::create($record->toArray());
                        $this->dispatch('updateInfolistTrailPlanner');
                    }),
                TableAction::make('value')
                    ->label('Alterar')
                    ->icon('heroicon-m-pencil-square')
                    ->iconButton()

                    ->fillForm(fn (TicketPlanner $record): array => [
                        'value' => $record->value,
                        'due_date' => $record->due_date
                    ])
                    ->form([
                        Money::make('value')
                            ->label('Valor'),
                        DatePicker::make('due_date')
                            ->label('Data de Vencimento')
                    ])
                    ->action(function (array $data, TicketPlanner $record): void {
                        $record->update([
                            'value' => $data['value'],
                            'due_date' => $data['due_date']
                        ]);

                        $this->dispatch('updateInfolistTrailPlanner');
                    })
                    ->modalSubmitActionLabel('Salvar')
                    ->slideOver(),
                TableAction::make('remove')
                    ->label('Remover')
                    ->color('danger')
                    ->icon('heroicon-m-trash')
                    ->iconButton()
                    ->requiresConfirmation()
                    ->action(function (TicketPlanner $record): void {
                        $record->delete();
                        $this->dispatch('updateInfolistTrailPlanner');
                    })
            ])
            ->paginated(false);
    }

    public function compositionForm(Form $form): Form
    {
        return $form
            ->schema([
                FormSection::make('Composição')
                    ->description("Toda pessoa que compunha o valor da parcela mensal")
                    ->schema([
                        Repeater::make('dataComposition.compositions')
                            ->statePath('dataComposition')
                            ->id('compositionRepeater')
                            ->label('')
                            ->deletable(false)
                            ->addable(false)
                            ->reorderable(false)
                            ->live(onBlur: true)
                            ->afterStateUpdated(function (Get $get): void {
                                $composition = collect($this->dataComposition);
                                $composition->map(function (array $item) {
                                    $value = MoneyTrait::convertToDatabase($item['monthly_value'], false);

                                    CompositionTrail::where('id', $item['composition_trail_id'])
                                        ->update([
                                            'monthly_value' => $value,
                                        ]);
                                });
                            })
                            ->schema([
                                TextInput::make('name')
                                    ->label('Nome')
                                    ->disabled(),
                                TextInput::make('cpf')
                                    ->label('CPF / CNPJ')
                                    ->disabled(),
                                Money::make('monthly_value')
                                    ->label('Valor Mensal')
                                    ->dehydrated(false)
                                    ->extraAlpineAttributes([ // remove after plugin updates
                                        'x-init' => 'function() {
                                            let money = $el.value;
                                                money = money.replace(/\D/g, \'\');
                                                money = (parseFloat(money) / 100).toLocaleString(\'pt-BR\', { minimumFractionDigits: 2 });
                                                $el.value = money === \'NaN\' ? \'0,00\' : money;
                                        }',
                                    ], true)
                                    ->required(),
                                \Filament\Forms\Components\Actions::make([
                                    \Filament\Forms\Components\Actions\Action::make('delete')
                                        ->hiddenLabel(true)
                                        ->color('danger')
                                        ->icon('heroicon-m-trash')
                                        ->requiresConfirmation()
                                        ->action(function ($state) {
                                            CompositionTrail::find($state['composition_trail_id'])->delete();

                                            $this->compositionForm->fill($this->getComposition());
                                        }),
                                ])
                                ->verticalAlignment(VerticalAlignment::End)
                                ->alignEnd()
                            ])
                            ->columns(4),
                    ])
                    ->headerActions([
                        FormAction::make('add_composition')
                            ->label("Adicionar")
                            ->icon('heroicon-m-plus-circle')
                            ->color('success')
                            ->outlined()
                            ->form([
                                Select::make('composition_id')
                                    ->label('Selecionar pessoa')
                                    ->preload()
                                    ->searchable()
                                    ->options(function () {
                                        return Composition::orderByDesc('created_at')->get()->mapWithKeys(function ($model) {
                                            return [$model->id => "{$model->name} [{$model->cpf}]"];
                                        });
                                    })
                                    ->createOptionForm([
                                        Group::make([
                                            TextInput::make('name')
                                                ->label('Nome Completo')
                                                ->required(),
                                            TextInput::make('email')
                                                ->label('Email')
                                                ->email()
                                                ->unique()
                                                ->required(),
                                            TextInput::make('phone')
                                                ->label('Telefone')
                                                ->mask('(99) 99999-9999')
                                                ->tel()
                                                ->required(),
                                            TextInput::make('cpf')
                                                ->label('CPF/CPNJ')
                                                ->mask(Masks::documents())
                                                ->unique()
                                                ->required(),
                                            Select::make('type')
                                                ->label('Tipo de Terceiro')
                                                ->options(CompositionTypeEnum::class)
                                                ->required(),
                                            FormSection::make()
                                                ->label('Dados financeiros')
                                                ->description('Dados financeiros')
                                                ->schema(FinancialAccountForm::form()),
                                        ])->columns(2),
                                    ])
                                    ->createOptionUsing(function (array $data): int {
                                        $composition = Composition::create($data);

                                        return $composition->id;
                                    }),
                            ])
                            ->action(function (array $data) {
                                $this->record->compositions()->create([
                                    'composition_id' => $data['composition_id']
                                ]);

                                $this->compositionForm->fill($this->getComposition());
                            }),
                    ])
                ->collapsible()
            ]);
    }

    public function installmentForm(Form $form): Form
    {
        return $form
            ->schema([
                FormActions::make([
                    FormAction::make('add_balloon')
                        ->label('Adicionar Reforços')
                        ->button()
                        ->color('warning')
                        ->outlined()
                        ->form([
                            Money::make('value')
                                ->label('Valor')
                                ->required(),
                            DatePicker::make('due_date')
                                ->label('Data')
                                ->default(function () {
                                    return now()->firstOfMonth()->addMonth()->addDays(9);
                                })
                                ->required()
                        ])
                        ->action(function (array $data): void {
                            $dueDate = Carbon::parse($data['due_date']);

                            TicketPlanner::create([
                                'trail_id' => $this->record->id,
                                'ticket_type_id' => TicketType::BALLOON_ID,
                                'due_date' => $dueDate,
                                'value' => $data['value'],
                            ]);

                            Notification::make()
                                ->success()
                                ->title('Criado com sucesso!')
                                ->send();

                            $this->updateTableAndInfolist();
                        })
                        ->modalSubmitActionLabel('Salvar'),
                    FormAction::make('add_installment')
                        ->label('Adicionar Parcela')
                        ->button()
                        ->outlined()
                        ->form([
                            Grid::make(2)
                                ->schema([
                                    Money::make('value')
                                        ->label('Valor')
                                        ->required(),
                                    TextInput::make('installments')
                                        ->label('Nº de parcelas')
                                        ->numeric()
                                        ->default(24)
                                        ->maxValue(48)
                                        ->required(),
                                    DatePicker::make('due_date')
                                        ->label('Primeira parcela em:')
                                        ->default(fn () => now()->firstOfMonth()->addMonth()->addDays(9))
                                        ->required()
                                ])
                        ])
                        ->action(function (array $data): void {
                            $dueDate = Carbon::parse($data['due_date']);

                            for ($i = 0; $i < $data['installments']; $i++) {
                                TicketPlanner::create([
                                    'trail_id' => $this->record->id,
                                    'ticket_type_id' => TicketType::INSTALMENTS_ID,
                                    'due_date' => $dueDate,
                                    'value' => $data['value'],
                                ]);

                                $dueDate = $dueDate->addMonth();
                            }

                            Notification::make()
                                ->success()
                                ->title('Criado com sucesso!')
                                ->send();

                            $this->updateTableAndInfolist();
                        })
                        ->modalSubmitActionLabel('Salvar'),
                ])->fullWidth()
            ]);
    }

    public function trailInfoList(Infolist $infolist): Infolist
    {
        return $infolist
            ->state($this->data)
            ->schema([
                Section::make('Detalhes Gerais')
                    ->description("Lista os principais detalhes que compõe a trilha")
                    ->schema([
                        Section::make('Detalhes da Trilha')
                            ->description('Informações da compra do imóvel')
                            ->aside()
                            ->schema([
                                TextEntry::make('client.name')
                                    ->label('Cliente:'),
                                TextEntry::make('property_enterprise_name')
                                    ->label('Empreendimento:'),
                                TextEntry::make('property_name')
                                    ->label('Propriedade:'),
                            ])
                            ->columns(2),
                        Section::make('Configurações')
                            ->description('Configurações da composição da trilha')
                            ->aside()
                            ->schema([
                                TextEntry::make('balloon_amount')
                                    ->label('Quantidade de Reforços:'),
                                TextEntry::make('installments')
                                    ->label('Quantidade de Parcelas:'),
                                TextEntry::make('next_balloon_date')
                                    ->label('Próximo Reforços:')
                                    ->date('d/m/Y'),
                                TextEntry::make('next_installment_date')
                                    ->label('Próxima Parcela:')
                                    ->date('d/m/Y')
                            ])
                            ->columns(2),
                        Section::make('Valores Planejados')
                            ->description('Composições dos valores planejados da trilha')
                            ->aside()
                            ->schema([
                                TextEntry::make('balloon_total_value')
                                    ->label('Valor total dos Reforços:')
                                    ->badge()
                                    ->color('warning')
                                    ->money('BRL'),
                                TextEntry::make('installment_total_value')
                                    ->label('Valor total das Parcelas:')
                                    ->badge()
                                    ->color('primary')
                                    ->money('BRL'),
                                TextEntry::make('total_value')
                                    ->label('Soma total:')
                                    ->color('danger')
                                    ->size(TextEntrySize::Large)
                                    ->weight(FontWeight::Bold)
                                    ->money('BRL'),
                            ])
                            ->columns(3)
                    ])
                    ->collapsed(),
            ]);
    }

    public function generateTrail(): Action
    {
        return Action::make('generateTrail')
                ->label('Gerar Trilha')
                ->color('warning')
                ->requiresConfirmation()
                ->extraAttributes(fn () => [
                    'class' => 'w-full'
                ])
                ->modalHeading('Gerar trilha?')
                ->modalDescription('Tem certeza que deseja gerar a trilha? Após a confirmação, não será possível nenhuma alteração!')
                ->modalSubmitActionLabel('Sim, gerar!')
                ->action(function () {
                    if (! $this->checkAllFields()) {
                        return ;
                    }

                    $this->record->trail_tax = MoneyTrait::convertToDatabase($this->dataTax['trail_tax'], false);
                    $this->record->property->projected_value = MoneyTrait::convertToDatabase($this->dataTax['projected_value']);
                    $this->record->save();
                    $this->record->property->save();

                    GenerateTicketsJob::dispatch($this->record->id);

                    Notification::make()
                        ->success()
                        ->title('Trilha criada com sucesso!')
                        ->send();

                    return redirect()
                        ->route('filament.admin.resources.trails.view', $this->record->id);
                })
                ->disabled(function () {
                    if ($this->data['installments'] == 0) {
                        return true;
                    }

                    if ($this->dataTax['trail_tax'] == 0) {
                        return true;
                    };

                    return false;
                })
                ->modalHeading('Gerar trilha?')
                ->modalDescription('Tem certeza que deseja gerar a trilha? Após a confirmação, não será possível nenhuma alteração!')
                ->modalSubmitActionLabel('Sim, gerar!');
    }

    public function render()
    {
        return view('livewire.trail-planner-component');
    }

    #[On('updateInfolistTrailPlanner')]
    public function setData(bool $startPage = false): void
    {
        $model = $this->record->load(['client', 'planTicket', 'property.company']);

        $totalValue = $model->planTicket->sum('value');

        if ($startPage) {
            $trailTax = $model->trail_tax;
            if ($trailTax == 0) {
                $trailTax = Number::format($model->property->projected_value * 0.00001, 2);
            }

            $this->dataTax = [
                'projected_value' => $model->property->projected_value,
                'trail_tax' => $trailTax,
            ];
        }

        $this->data = [
            'client' => $model->client,
            'company' => $model->property->company,
            'property_enterprise_name' => $model->property->enterprise->name,
            'property_name' => $model->property->name,
            'balloon_amount' => $model->planTicket->where('ticket_type_id', TicketType::BALLOON_ID)->count(),
            'installments' => $model->planTicket->where('ticket_type_id', TicketType::INSTALMENTS_ID)->count(),
            'next_balloon_date' => $model->planTicket->where('ticket_type_id', TicketType::BALLOON_ID)->sortBy('due_date')->first()?->due_date,
            'next_installment_date' => $model->planTicket->where('ticket_type_id', TicketType::INSTALMENTS_ID)->sortBy('due_date')->first()?->due_date,
            'act_total_value' => $model->planTicket->where('ticket_type_id', TicketType::ACT_ID)->sum('value'),
            'balloon_total_value' => $model->planTicket->where('ticket_type_id', TicketType::BALLOON_ID)->sum('value'),
            'installment_total_value' => $model->planTicket->where('ticket_type_id', TicketType::INSTALMENTS_ID)->sum('value'),
            'total_value' => $totalValue,
            'target_value' => $model->tickets_total_value,
            'value' => $model->property->value,
        ];

        $this->data['difer'] = round($this->data['total_value'], 2) - round($this->data['target_value'], 2);
    }

    protected function updateTableAndInfolist(): void
    {
        $this->dispatch('updatePlanTable');
        $this->dispatch('updateInfolistTrailPlanner');
    }

    public function formatCompositions(Collection $compositions): array
    {
        $data = [];
        foreach ($compositions as $record) {
            $data[] = [
                'name' => $record->composition->name,
                'phone' => $record->composition->phone,
                'cpf' => $record->composition->cpf,
                'monthly_value' => $record->monthly_value,
                'composition_trail_id' => $record->id,
            ];
        }

        return $data;
    }

    private function handleWallets(): void
    {
        $compositions = $this->record->compositions;

        $checks = [];

        foreach ($compositions as $compositionTrail) {
            if ($compositionTrail->composition->cpf != config('trail.trail_data.cnpj') && ! $compositionTrail->composition->wallet()->exists()) {
                $checks['compositions_wallet'] = $this->createCompositionWallet($compositionTrail->composition);
            }
        }

        $seller = $this->record->property->company;
        if (! $seller->wallet()->exists()) {
            $checks['company_wallet'] = $this->createCompanyWallet($seller);
        }

        $client = $this->record->client;
        if (! $client->wallet()->exists()) {
            $checks['client_wallet'] = $this->createClientWallet($client);
        }

        $checks = Arr::flatten($checks);
        $checksCounts = count($checks);

        if (count(array_filter($checks)) == $checksCounts) {
            $this->dispatch('close-modal', id: 'background-process');
        }
    }

    private function createCompositionWallet(Composition $model): bool
    {
        $data = [
            'name' => $model->name,
            'email' => $model->email,
            'cpf' => $model->cpf,
            'phone' => $model->phone ?? '',
            'client_type' => 'composition',
            'client_id' =>  $model->id
        ];

        try {
            $asaasService = app()->make(AsaasServiceContract::class);
            $customerCreated = $asaasService->createAsaasCustomer($data);

            $model->wallet()->create([
                'gateway' => TicketGateway::asaas,
                'gateway_id' => $customerCreated['id'],
                'cpf' => $data['cpf'],
                'phone' => $data['phone'],
            ]);

            Notification::make()
                ->title("Carteira de {$model->name} criada!")
                ->success()
                ->send();

            $this->dispatch('updateInfolistTrailPlanner');
        } catch (Throwable $exception) {
            Log::alert("Error on create Composition asaas Wallet", [$exception]);

            Notification::make()
                ->title("Erro ao criar carteira para CPF {$data['cpf']}")
                ->danger()
                ->send();

            return false;
        }

        return true;
    }

    private function createCompanyWallet(Company $model): bool
    {
        $data = [
            'name' => $model->social_reason ?? $model->fantasy_name,
            'email' => $model->email,
            'cpf' => $model->cnpj,
            'phone' => $model->phone ?? '',
            'client_type' => 'company',
            'client_id' =>  $model->id
        ];

        try {
            $asaasService = app()->make(AsaasServiceContract::class);
            $customerCreated = $asaasService->createAsaasCustomer($data);

            $model->wallet()->create([
                'gateway' => TicketGateway::asaas,
                'gateway_id' => $customerCreated['id'],
                'cpf' => $data['cpf'],
                'phone' => $data['phone'],
            ]);

            Notification::make()
                ->title("Carteira de {$data['name']} criada!")
                ->success()
                ->send();

            $this->dispatch('updateInfolistTrailPlanner');
        } catch (Throwable $exception) {
            Log::alert("Error on create Company asaas Wallet", [$exception]);

            Notification::make()
                ->title("Erro ao criar carteira para CNPJ {$data['cpf']}")
                ->danger()
                ->send();

            return false;
        }

        return true;
    }

    private function createClientWallet(Client $model): bool
    {
        $data = [
            'name' => $model->name,
            'email' => $model->email,
            'cpf' => $model->cpf,
            'phone' => $model->phone ?? '',
            'client_type' => 'client',
            'client_id' =>  $model->id
        ];

        try {
            $asaasService = app()->make(AsaasServiceContract::class);
            $customerCreated = $asaasService->createAsaasCustomer($data);

            $model->wallet()->create([
                'gateway' => TicketGateway::asaas,
                'gateway_id' => $customerCreated['id'],
                'cpf' => $data['cpf'],
                'phone' => $data['phone'],
            ]);

            Notification::make()
                ->title("Carteira de {$model->name} criada!")
                ->success()
                ->send();

            $this->dispatch('updateInfolistTrailPlanner');
        } catch (Throwable $exception) {
            Log::alert("Error on create Client asaas Wallet", [$exception]);

            Notification::make()
                ->title("Erro ao criar carteira para CPF {$data['cpf']}")
                ->danger()
                ->send();

            return false;
        }

        return true;
    }

    private function updateCountPaymentMethods()
    {
        $ticketsType = TicketPlanner::where('trail_id', $this->record->id)
            ->selectRaw('ticket_type_id, COUNT(*) as total')
            ->groupBy('ticket_type_id')
            ->get();

        Trail::find($this->record->id)
            ->update([
                'installments' => $ticketsType->where('ticket_type_id', TicketType::INSTALMENTS_ID)->first()->total ?? 0,
                'balloon_amount' => $ticketsType->where('ticket_type_id', TicketType::BALLOON_ID)->first()->total ?? 0,
            ]);
    }

    private function checkAllFields(): bool
    {
        $totalCompositions = 0;
        foreach ($this->dataComposition as $compositions) {
            if ($compositions['monthly_value'] > 0) {
                $totalCompositions += MoneyTrait::convertToDatabase($compositions['monthly_value'], false);
                continue;
            }

            Notification::make()
                ->danger()
                ->title('Algo não está correto! Verifique se nenhum valor da composição está zerado!')
                ->send();

            return false;
        }

        $ticketPlanner = TicketPlanner::where('trail_id', $this->record->id)
            ->where('ticket_type_id', TicketType::INSTALMENTS_ID)
            ->first();

        if (round($totalCompositions - $ticketPlanner->value, 2) > 0.01) {
            Notification::make()
                ->danger()
                ->seconds(15)
                ->title('Algo não está correto! A soma dos valores da composição não corresponde ao valor da parcela!')
                ->body("Valor total Composição: $totalCompositions <br> Valor parcela comparativa: $ticketPlanner->value")
                ->send();

            return false;
        }

        if ($this->dataTax['projected_value'] <= 0) {
            return false;
        }

        if ($this->dataTax['trail_tax'] <= 0) {
            return false;
        }

        return true;
    }

    public function getComposition(): array
    {
        $model = $this->record->load(['compositions']);

        return $this->dataComposition = $this->formatCompositions($model->compositions);
    }
}
