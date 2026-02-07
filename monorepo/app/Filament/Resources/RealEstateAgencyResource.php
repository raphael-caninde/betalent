<?php

namespace App\Filament\Resources;

use App\Enums\CompanyTypeEnum;
use App\Enums\MaritalStatusEnum;
use App\Enums\RealEstateAgencyStatusEnum;
use App\Filament\Resources\RealEstateAgencyResource\Pages;
use App\Filament\Resources\RealEstateAgencyResource\Pages\CreateRealEstateAgency;
use App\Models\Address;
use App\Models\City;
use App\Models\Captur;
use App\Models\Company;
use App\Models\Enterprise;
use App\Models\Person;
use App\Models\Property;
use App\Models\RealEstateAgency;
use Filament\Forms\Components\RichEditor;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\SpatieMediaLibraryFileUpload;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Wizard;
use Filament\Forms\Components\Wizard\Step;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Support\RawJs;
use Filament\Tables;
use Filament\Tables\Table;
use Leandrocfe\FilamentPtbrFormFields\Money;

class RealEstateAgencyResource extends Resource
{
    protected static ?string $model = RealEstateAgency::class;
    protected static ?string $modelLabel = 'Agenciamento'; 
    protected static ?string $pluralModelLabel = 'Agenciamentos';

    protected static ?string $navigationIcon = 'heroicon-o-rectangle-stack';
   
    public static function form(Form $form): Form
    {
        return $form
            ->columns(1)
            ->schema([
                Wizard::make([
                    Step::make('Informações do Agenciamento')
                        ->columns(1)
                        ->schema(components: [
                            Select::make('company_id')
                                ->label('Proprietário')
                                ->required()
                                ->options(self::getCompanyOptions())
                                ->searchable()
                                ->createOptionForm([
                                    TextInput::make('social_reason')
                                        ->label('Razão social / Nome ')
                                        ->required()
                                        ->maxLength(255),
                                    TextInput::make('fantasy_name')
                                        ->label('Nome fantasia')
                                        ->required()
                                        ->maxLength(255),
                                    TextInput::make('cnpj')
                                        ->label('CPF / CNPJ')
                                        ->mask(RawJs::make(<<<'JS'
                                            $input.length < 15 ? '999.999.999-99' : '99.999.999/9999-99'
                                        JS))
                                        ->required(),
                                    TextInput::make('phone')
                                        ->label('Telefone')
                                        ->mask('(99) 99999-9999')
                                        ->tel()
                                        ->required()
                                        ->minLength(11)
                                        ->maxLength(15),
                                    Select::make('company_type')
                                        ->label('Tipo de proprietário')
                                        ->options(CompanyTypeEnum::class)
                                        ->required(),
                                    TextInput::make('pix')
                                        ->label('Chave PIX')
                                        ->maxLength(255)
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
                                    Select::make(name: 'marital_status')
                                        ->label('Estado civil')
                                        ->options(MaritalStatusEnum::class)
                                        ->required(),
                                    TextInput::make('profession')
                                        ->label('Profissão')
                                        ->required(),
                                    TextInput::make('phone')
                                        ->label('Telefone para contato')
                                        ->required(),
                                    TextInput::make('email')
                                        ->email()
                                        ->label('Email')
                                        ->required(),
                                    Select::make('address_id')
                                        ->label('Endereço')
                                        ->options(Address::query()->pluck('street', 'id'))
                                        ->searchable()
                                        ->getOptionLabelFromRecordUsing(callback: fn (Address $record) => " {$record->city->description} - {$record->street} - {$record->neighborhood}")
                                        ->createOptionForm([
                                            Select::make('city_id')
                                                ->label('Cidade')
                                                ->required()
                                                ->options(City::all()->pluck('description', 'id')),
                                            TextInput::make('street')
                                                ->label('Rua')
                                                ->required()
                                                ->minLength(3)
                                                ->maxLength(255),
                                            TextInput::make('complement')
                                                ->label('Complemento')
                                                ->minLength(3)
                                                ->maxLength(255),
                                            TextInput::make('neighborhood')
                                                ->label('Bairro')
                                                ->required()
                                                ->minLength(3)
                                                ->maxLength(255),
                                            TextInput::make('number')
                                                ->label('Número')
                                                ->integer()
                                                ->required(),
                                            TextInput::make('zip_code')
                                                ->label('Cep')
                                                ->mask('99999-999')
                                                ->required()
                                                ->maxLength(9),
                                        ]),
                                    SpatieMediaLibraryFileUpload::make(name: 'image')
                                        ->label('Cópia do documento do proprietário')
                                        ->image()
                                        ->visibility('public')
                                        ->imageEditor()
                                        ->imageResizeTargetWidth('120')
                                        ->imageResizeTargetHeight('80')
                                        ->columnSpanFull(),

                                    ])
                                ->createOptionUsing(function (array $data) {
                                        $company = Company::create(attributes: $data);
                                        return $company->id; 
                                    }),
                            Select::make('captur_id')
                                    ->label('Captador')
                                    ->options(
                                        Person::whereHas('roles', function ($query) {
                                            $query->where('name', 'Seller');
                                        })->pluck('name', 'id'))
                                    ->searchable()
                                    ->required()
                                ->createOptionForm([
                                    TextInput::make('description')
                                        ->label('Nome completo do agenciador')
                                        ->required(),
                                    TextInput::make('cpf')
                                        ->label('CPF do agenciador')
                                        ->mask(RawJs::make(<<<'JS'
                                            $input.length < 15 ? '999.999.999-99' : '99.999.999/9999-99'
                                        JS))
                                        ->maxLength(18)
                                        ->minLength(11)
                                        ->required(),
                                    TextInput::make('identification')
                                        ->label('CRECI do agenciador')
                                        ->required(),
                                    TextInput::make('email')
                                        ->label('Email do agenciador')
                                        ->email()
                                        ->required()
                                ])
                                ->createOptionUsing(function (array $data) {
                                    return Captur::create($data)->id;
                                }),
                            Select::make('enterprise_id')
                                    ->label('Empreendimento')
                                    ->required()
                                    ->options(Enterprise::query()->pluck('name', 'id'))
                                    ->searchable()
                                    ->getOptionLabelFromRecordUsing(fn (Enterprise $record) => "{$record->name}")
                                    ->createOptionForm([
                                        TextInput::make('enterprise_name')
                                            ->label('Nome do empreendimento')
                                            ->required(),
                                        TextInput::make('delivery_year')
                                            ->label('Ano de Entrega:')
                                            ->integer()
                                            ->mask('9999')
                                            ->minLength(4)
                                            ->maxLength(4)
                                            ->required(),
                                        Select::make('enterprise_address_id')
                                            ->label('Endereço')
                                            ->options(Address::query()->pluck('street', 'id'))
                                            ->searchable()
                                            ->getOptionLabelFromRecordUsing(fn (Address $record) => "{$record->city->description} - {$record->street} - {$record->neighborhood}")
                                            ->createOptionForm([
                                                Select::make('city_id')
                                                    ->label('Cidade')
                                                    ->options(City::all()->pluck('description', 'id'))
                                                    ->required(),
                                                TextInput::make('street')
                                                    ->label('Rua')
                                                    ->required()
                                                    ->minLength(3)
                                                    ->maxLength(255),
                                                TextInput::make('complement')
                                                    ->label('Complemento')
                                                    ->minLength(3)
                                                    ->maxLength(255),
                                                TextInput::make('neighborhood')
                                                    ->label('Bairro')
                                                    ->required()
                                                    ->minLength(3)
                                                    ->maxLength(255),
                                                TextInput::make('number')
                                                    ->label('Número')
                                                    ->integer()
                                                    ->required(),
                                                TextInput::make('zip_code')
                                                    ->label('CEP')
                                                    ->mask('99999-999')
                                                    ->required()
                                                    ->maxLength(9),
                                            ])
                                            ->createOptionUsing(function (array $data) {
                                                return Address::create($data)->id;
                                            })
                                        ->required(),
                                    SpatieMediaLibraryFileUpload::make('presentation')
                                        ->label('Apresentação do Empreendimento')
                                        ->visibility('public')
                                        ->collection('presentation')
                                        ->image()
                                        ->acceptedFileTypes(['application/pdf'])
                                        ->maxSize(50 * 1024)
                                        ->columnSpan('full'),
                                    RichEditor::make('enterprise_description')
                                        ->label('Descrição da empresa')
                                        ->required()
                                        ->columnSpanFull(),
                                    ])
                                    ->columnSpanFull()
                                    ->createOptionUsing(function (array $data) {

                                        $enterprise = Enterprise::create([
                                            'address_id' => $data['enterprise_address_id'], 
                                            'description' => $data['enterprise_description'],
                                            'name' => $data['enterprise_name'],
                                            'delivery_year' => $data['delivery_year'],
                                        ]);

                                        if (isset($data['presentation'])) {
                                            $enterprise->addMediaFile($data['presentation'], 'presentation');
                                        }
                    
                                        return $enterprise->id;
                                }),

                                Select::make('property_id')
                                ->label('Imóvel')
                                ->required()
                                ->options(
                                    Property::query()
                                        ->whereNotNull('name')
                                        ->whereNotNull('unit_number')
                                        ->get()
                                        ->mapWithKeys(function ($property) {
                                            return [$property->id => "{$property->name} - Unidade {$property->unit_number}"];
                                        })
                                )
                                ->searchable()
                                ->createOptionForm([
                                    Select::make('company_id')
                                        ->label('Proprietário')
                                        ->required()
                                        ->options(self::getCompanyOptions()),
                                    Select::make('enterprise_id')
                                        ->label('Empreendimento')
                                        ->required()
                                        ->options(Enterprise::query()->pluck('name', 'id'))
                                        ->searchable()
                                        ->getOptionLabelFromRecordUsing(fn (Enterprise $record) => "{$record->name}"),
                                    Select::make('captur_id')
                                        ->label('Captador')
                                        ->options(
                                            Person::whereHas('roles', function ($query) {
                                                $query->where('name', 'Seller');
                                            })->pluck('name', 'id')
                                        )
                                        ->searchable()
                                        ->required(),
                                    TextInput::make(name: 'name')
                                        ->label('Nome')
                                        ->required(),
                                    TextInput::make(name: 'unit_number')
                                        ->label('Número da unidade')
                                        ->required(),
                                    TextInput::make('type')
                                        ->label('Tipo')
                                        ->required(),
                                    TextInput::make('floor')
                                        ->numeric()
                                        ->label('Andar')
                                        ->required(),
                                    TextInput::make('square_meter')
                                        ->numeric()
                                        ->label('Área privativa')
                                        ->required(),
                                    TextInput::make('bedroom_number')
                                        ->numeric()
                                        ->label('N° de dormitórios')
                                        ->required(),
                                    TextInput::make('suites_number')
                                        ->numeric()
                                        ->label('N° de suítes')
                                        ->required(),
                                    TextInput::make('parking_number')
                                        ->numeric()
                                        ->label('Vaga de garagem')
                                        ->required(),
                                    Money::make('value')
                                        ->label('Valor do imóvel')
                                        ->dehydrateMask(false)
                                        ->prefix('R$ ')
                                        ->required(),
                                    TextInput::make('registration_number')
                                        ->numeric()
                                        ->label('Número de inscrição de IPTU')
                                        ->required(),
                                    TextInput::make('water_register')
                                        ->numeric()
                                        ->label('Número de inscrição de concessionária de água e esgoto')
                                        ->required(),
                                    TextInput::make('condominium_manager')
                                        ->label('Nome da administradora de condomínio')
                                        ->required(),
                                    TextInput::make('solar_position')
                                        ->label('Posição solar')
                                        ->required(),
                                ])
                                ->createOptionUsing(function (array $data) {
                                    $createRealEstateAgency= app(CreateRealEstateAgency::class);
                                    $property = $createRealEstateAgency->createProperty($data);   

                                    return $property->id; 
                                })
                    ]),
                    Step::make('Anexos')
                        ->columns()
                        ->schema(components: [
                            SpatieMediaLibraryFileUpload::make('enrollment_copy')
                                ->label('Cópia da certidão (matrícula) do imóvel')
                                ->collection('enrollment_copy')
                                ->required()
                                ->acceptedFileTypes(['application/pdf', 'image/*'])
                                ->maxSize(50 * 1024)
                                ->columnSpan('full'),
                            SpatieMediaLibraryFileUpload::make('other_attachments')
                                ->label('Outros anexos')
                                ->collection('other_attachments')
                                ->acceptedFileTypes(['application/pdf', 'image/*'])
                                ->maxSize(50 * 1024)
                                ->columnSpan('full'),
                            SpatieMediaLibraryFileUpload::make('property_photos')
                                ->label('Fotos do imóvel')
                                ->collection('property_photos')
                                ->image()
                                ->multiple()
                                ->visibility('public')
                                ->imageEditor()
                                ->imageCropAspectRatio('16:9')
                                ->imageResizeTargetWidth(1920)
                                ->imageResizeTargetHeight(1080)
                                ->acceptedFileTypes(['image/jpeg', 'image/png'])
                                ->maxSize(50 * 1024)
                                ->columnSpan('full'),
                        ]),
                ])->skippable()
            ]);
    }

    public static function table(Table $table): Table
    
    {
        return  $table
        ->query(function () {
            $user = auth('web')->user();
        
            $query = self::getModel()::with('property', 'enterprise', 'captur');
        
            if (!$user->hasRole('Super Admin')) {
                $query->where('real_estate_agencies.created_by', $user->id); 
            }
                
            return $query;
        })
            ->columns([
                Tables\Columns\TextColumn::make('company.social_reason')
                    ->label('Proprietário')
                    ->sortable()
                    ->searchable(),
                Tables\Columns\TextColumn::make('enterprise.name')
                    ->label('Empreendimento')
                    ->sortable()
                    ->searchable(),
                Tables\Columns\TextColumn::make('captur.name')
                    ->label('Agente')
                    ->sortable()
                    ->searchable(),
                Tables\Columns\TextColumn::make('property.name')
                    ->label('Unidade')
                    ->sortable()
                    ->searchable(),
                Tables\Columns\TextColumn::make('property.floor')
                    ->label('Andar')
                    ->sortable()
                    ->searchable(),
                Tables\Columns\TextColumn::make('property.id')
                    ->label('Área Privativa (m²)')
                    ->sortable()
                    ->searchable(),
                Tables\Columns\TextColumn::make('property.bedroom_number')
                    ->label('Dormitórios')
                    ->sortable()
                    ->searchable(),
                Tables\Columns\TextColumn::make('property.suites_number')
                    ->label('Suítes')
                    ->sortable()
                    ->searchable(),
                Tables\Columns\TextColumn::make('property.parking_number')
                    ->label('Vagas de Garagem')
                    ->sortable()
                    ->searchable(),
                Tables\Columns\TextColumn::make('property.value')
                    ->label('Valor de Venda')
                    ->prefix('R$ ')
                    ->numeric()
                    ->sortable(),
                Tables\Columns\TextColumn::make('property.registration_number')
                    ->label('Inscrição de IPTU')
                    ->sortable(),
                Tables\Columns\TextColumn::make('property.water_register')
                    ->label('Inscrição de Concessionária de Água e Esgoto')
                    ->sortable(),
                Tables\Columns\SelectColumn::make('status')
                    ->label('Status')
                    ->options([
                        RealEstateAgencyStatusEnum::ACTIVE->value => 'Ativo',
                        RealEstateAgencyStatusEnum::PENDING->value => 'Pendente',
                        RealEstateAgencyStatusEnum::PENDING_SUBSCRIPTION->value => 'Assinatura Pendente',
                        RealEstateAgencyStatusEnum::INACTIVE->value => 'Inativo',
                    ])
                    ->sortable()
                    ->disabled(fn () => !auth()->user()->can('edit-status'))
                    ->extraAttributes([
                        'style' => 'width: 150px;', 
                    ]),
            ])
            ->filters([
                //
            ])
            ->actions([
                Tables\Actions\EditAction::make(),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\DeleteBulkAction::make(),
                ]),
            ])
            ->emptyStateActions([
                Tables\Actions\CreateAction::make(),
            ]);
    }

    public static function canViewAny(): bool
    {
        return auth()->user()->can('create Property');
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
            'index' => Pages\ListRealEstateAgency::route('/'),
            'create' => Pages\CreateRealEstateAgency::route('/create'),
            'edit' => Pages\EditRealEstateAgency::route('/{record}/edit'),
        ];
    }

    public static function getNavigationBadge(): ?string
    
    {
        $user = auth()->user();

        if ($user && $user->isSuperAdmin()) {
            return static::getModel()::count();
        }
    
        if ($user) {
            return  static::getModel()::where('created_by', $user->id)->count();
        }
    
        return null;
    }

    public static function getCompanyOptions()
    {
        return Company::query()
            ->get()
            ->mapWithKeys(function ($company) {
                return [$company->id => "{$company->social_reason} - CPF/CNPJ: {$company->cnpj}"];
            });
    }

}
