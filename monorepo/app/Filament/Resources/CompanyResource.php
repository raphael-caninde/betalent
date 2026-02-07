<?php

namespace App\Filament\Resources;

use App\Enums\MaritalStatusEnum;
use App\Enums\RolePersonEnum;
use App\Filament\Resources\CompanyResource\Pages;
use App\Filament\Resources\Components\AddressSelect;
use App\Models\BankAccount;
use App\Models\Captur;
use App\Models\Company;
use App\Models\Person;
use App\Rules\CpfExistsRoleValid;
use App\Rules\EmailAlreadyExists;
use App\Rules\IsCpfCnpjValid;
use Filament\Forms;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Section;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\SpatieMediaLibraryFileUpload;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables\Actions\BulkActionGroup;
use Filament\Tables\Actions\CreateAction;
use Filament\Tables\Actions\DeleteBulkAction;
use Filament\Tables\Actions\EditAction;
use Filament\Tables\Actions\ViewAction;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rules\Unique;

class CompanyResource extends Resource
{
    protected static ?string $model = Company::class;

    protected static ?string $modelLabel = 'Parceiro';

    protected static ?string $pluralModelLabel = 'Parceiros';

    protected static ?string $navigationIcon = 'heroicon-o-rectangle-stack';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Section::make('Imobiliária')
                    ->schema( [
                        Toggle::make('is_real_estate')
                            ->label('É uma Imobiliária?')
                            ->helperText('Marque se esta empresa é uma imobiliária')
                            ->default(false)
                            ->inline(false)
                            ->columnSpanFull(),
                        TextInput::make('cnpj')
                            ->label('CNPJ')
                            ->mask('99.999.999/9999-99')
                            ->rules([new IsCpfCnpjValid()])
                            ->live( true)
                            ->extraAttributes(['wire:model.lazy' => 'cnpj'])
                            ->unique(ignoreRecord: true, modifyRuleUsing: function (Unique $rule) {
                                return $rule->whereNull('deleted_at');
                            }),
                        TextInput::make('social_reason')
                            ->label('Nome')
                            ->required()
                            ->maxLength(255),
                        TextInput::make('creci')
                            ->label('Creci')
                            ->maxLength(255)
                            ->required(),
                        TextInput::make('email')
                            ->email()
                            ->required()
                            ->maxLength(255),
                        TextInput::make('phone')
                            ->label('Telefone')
                            ->mask('(99) 99999-9999')
                            ->required()
                            ->tel(),
                        AddressSelect::make('address_id', 'Endereço'),
                        TextInput::make('pix')
                            ->label('Chave PIX')
                            ->required(),
                        Select::make('pix_type')
                            ->label('Tipo de chave')
                            ->options(['CPF' => 'CPF',
                                'CNPJ' => 'CNPJ',
                                'EMAIL' => 'EMAIL',
                                'PHONE' => 'PHONE',
                                'EVP' => 'EVP',
                            ])
                            ->required(),
                        TextInput::make('account_number')
                            ->label('Nº da conta')
                            ->required(),
                        TextInput::make('branch_number')
                            ->label('Agência')
                            ->required(),
                    ])
                    ->columns(2),
                Section::make('Responsável')
                    ->schema([
                        TextInput::make('responsible_cpf')
                            ->label('CPF do responsável')
                            ->mask('999.999.999-99')
                            ->rules(
                                [
                                new IsCpfCnpjValid(),
                                fn($component)
                                    => $component->getRecord() && $component->getRecord()->exists ? ['cpf']
                                    : [new CpfExistsRoleValid(Person::class, RolePersonEnum::RESPONSIBLE->value)]
                                ])
                                ->extraAttributes(['wire:model.lazy' => 'cpf'])
                            ->required(),
                        TextInput::make('responsible_name')
                            ->label('Nome do responsável')
                            ->maxLength(255)
                            ->required(),
                        TextInput::make('responsible_rg')
                            ->label('RG')
                            ->maxLength(255),
                        TextInput::make('responsible_profession')
                            ->label('Profissão')
                            ->required(),
                        TextInput::make('responsible_email')
                            ->label('E-mail')
                            ->email()
                            ->required(),
                            TextInput::make('responsible_phone')
                            ->label('Telefone')
                            ->mask('(99) 99999-9999')
                            ->required(),
                        Select::make('responsible_marital_status')
                            ->label('Estado civil')
                            ->options(MaritalStatusEnum::class),
                        AddressSelect::make('responsible_address_id', 'Endereço'),
                    ])
                    ->columns(2),
            Section::make('Corretores')
            ->schema([
                Repeater::make('capturs')
                    ->label('Lista de Corretores')
                    ->schema([

                        TextInput::make('captur_cpf')
                        ->label('CPF')
                        ->mask('999.999.999-99')
                        ->rules([
                            new IsCpfCnpjValid(),
                            fn($component) => $component->getRecord() && $component->getRecord()->exists ? ['cpf']
                            : [new CpfExistsRoleValid(Person::class, null)]
                        ])
                        ->live()
                        ->required()
                        ->afterStateUpdated(function ($state, callable $set) {
                            if ($state) {
                                $person = Person::where('cpf', $state)->first();
                                if ($person) {
                                    $set('captur_name', $person->name);
                                    $set('captur_rg', $person->rg);
                                    $set('captur_profession', $person->profession);
                                    $set('captur_email', $person->email);
                                    $set('captur_phone', $person->phone);
                                    $set('captur_marital_status', $person->marital_status);
                                    $set('captur_address_id', $person->address_id);
                                }
                            }
                        })
                        ->extraAttributes(fn ($get) => [
                            'wire:model.lazy' => 'capturs.' . $get('id') . '.captur_cpf'
                        ]),
                        TextInput::make('captur_name')
                            ->label('Nome do corretor')
                            ->maxLength(255)
                            ->required(),
                        TextInput::make('captur_rg')
                            ->label('RG')
                            ->maxLength(255),
                        TextInput::make('captur_profession')
                            ->label('Profissão')
                            ->required(),
                        TextInput::make('captur_email')
                            ->label('E-mail')
                            ->rules(function ($component) {
                                $record = $component->getRecord();
                                return $record && $record->exists
                                    ? ['email']
                                    : [new EmailAlreadyExists(Person::class, "null")];
                            })
                            ->email()
                            ->required(),
                        TextInput::make('captur_phone')
                            ->label('Telefone')
                            ->mask('(99) 99999-9999')
                            ->required(),
                        Select::make('captur_marital_status')
                            ->label('Estado civil')
                            ->options(MaritalStatusEnum::class),
                        AddressSelect::make('captur_address_id', 'Endereço'),
                        TextInput::make('pix')
                            ->label('PIX')
                            ->required(),
                        Select::make('pix_type')
                            ->label('Tipo de Chave')
                            ->options([
                                'cpf' => 'CPF',
                                'email' => 'E-mail',
                                'phone' => 'Telefone',
                            ])
                            ->required(),
                        TextInput::make('account_number')
                            ->label('Número da conta')
                            ->required(),
                        TextInput::make('branch_number')
                            ->label('Número da agência')
                            ->required(),
                    ])
                    ->minItems(0)
                    ->columns(2)
                    ->saveRelationshipsUsing(function (array $state, $record) {
                        foreach ($state as $item) {
                            $person = Person::where('cpf', $item['captur_cpf'])->first();

                            $bankAccount = null;
                            if (isset($item['pix']) || isset($item['account_number'])) {
                                $bankAccountData = [
                                    'pix' => $item['pix'] ?? null,
                                    'pix_type' => $item['pix_type'] ?? null,
                                    'account_number' => $item['account_number'] ?? null,
                                    'branch_number' => $item['branch_number'] ?? null,
                                ];

                                if ($person && $person->bank_account_id) {
                                    $bankAccount = BankAccount::find($person->bank_account_id);
                                    if ($bankAccount) {
                                        $bankAccount->update($bankAccountData);
                                    } else {
                                        $bankAccount = BankAccount::create($bankAccountData);
                                    }
                                } else {
                                    $bankAccount = BankAccount::create($bankAccountData);
                                }
                            }

                            if (!$person) {
                                $person = new Person([
                                    'name' => $item['captur_name'],
                                    'cpf' => $item['captur_cpf'],
                                    'rg' => $item['captur_rg'] ?? null,
                                    'profession' => $item['captur_profession'],
                                    'email' => $item['captur_email'],
                                    'phone' => $item['captur_phone'],
                                    'marital_status' => $item['captur_marital_status'] ?? null,
                                    'address_id' => $item['captur_address_id'] ?? null,
                                    'bank_account_id' => $bankAccount ? $bankAccount->id : null,
                                    'created_by' => Auth::check() ? Auth::id() : null,
                                ]);
                                $person->save();
                            } else {
                                $person->update([
                                    'name' => $item['captur_name'],
                                    'rg' => $item['captur_rg'] ?? $person->rg,
                                    'profession' => $item['captur_profession'],
                                    'email' => $item['captur_email'],
                                    'phone' => $item['captur_phone'],
                                    'marital_status' => $item['captur_marital_status'] ?? $person->marital_status,
                                    'address_id' => $item['captur_address_id'] ?? $person->address_id,
                                    'bank_account_id' => $bankAccount ? $bankAccount->id : $person->bank_account_id,
                                ]);
                            }

                            $realEstateRole = \Spatie\Permission\Models\Role::where('name', RolePersonEnum::REAL_ESTATE->value)->first();
                            if ($realEstateRole) {
                                $existingRole = DB::table('people_roles')
                                    ->where('people_id', $person->id)
                                    ->where('role_id', $realEstateRole->id)
                                    ->first();

                                if (!$existingRole) {
                                    DB::table('people_roles')->insert([
                                        'people_id' => $person->id,
                                        'role_id' => $realEstateRole->id,
                                        'created_at' => now(),
                                        'updated_at' => now(),
                                    ]);
                                }
                            }

                            $captur = Captur::updateOrCreate(
                                ['people_id' => $person->id],
                                [
                                    'creci' => $item['creci'] ?? null,
                                    'company_id' => $record->id,
                                ]
                            );
                        }
                    }),
            ])
            ->columns(columns: 1),
                Forms\Components\Section::make('Documentos')
                    ->schema([
                        SpatieMediaLibraryFileUpload::make('card_cnpj')
                            ->label('Cartão CNPJ')
                            ->collection('card_cnpj')
                            ->multiple()
                            ->acceptedFileTypes(['application/pdf', 'image/*'])
                            ->maxSize(50 * 1024),
                        SpatieMediaLibraryFileUpload::make('file_creci')
                            ->label('Creci')
                            ->collection('file_creci')
                            ->multiple()
                            ->acceptedFileTypes(['application/pdf', 'image/*'])
                            ->maxSize(50 * 1024),
                        SpatieMediaLibraryFileUpload::make(name: 'rg_or_cnpj')
                            ->label('RG ou CPF')
                            ->collection('rg_or_cnpj')
                            ->multiple()
                            ->acceptedFileTypes(['application/pdf', 'image/*'])
                            ->maxSize(50 * 1024),
                        SpatieMediaLibraryFileUpload::make('other_docs')
                            ->label('Outros anexos')
                            ->collection('other_docs')
                            ->multiple()
                            ->acceptedFileTypes(['application/pdf', 'image/*'])
                            ->maxSize(50 * 1024),
                    ])
                    ->columns(1),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('social_reason')
                    ->label('Nome')
                    ->searchable(),
                TextColumn::make('responsible.name')
                    ->label('Nome do responsável')
                    ->searchable(),
                TextColumn::make('created_at')
                    ->label('Data de criação')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('updated_at')
                    ->label('Data de atualização')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                //
            ])
            ->actions([
                EditAction::make(),
                ViewAction::make()
            ])
            ->bulkActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ])
            ->emptyStateActions([
                CreateAction::make(),
            ]);
    }

    public static function getRelations(): array
    {
        return [
            //
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListCompany::route('/'),
            'create' => Pages\CreateCompany::route('/create'),
            'edit' => Pages\EditCompany::route('/{record}/edit'),
            'view' => Pages\ViewCompany::route('/{record}'),
        ];
    }

    public static function getNavigationBadge(): ?string
    {
        return static::getModel()::count();
    }
}
