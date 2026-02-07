<?php

namespace App\Filament\Resources;

use App\Enums\ClientsStatusEnum;
use App\Enums\MaritalStatusEnum;
use App\Enums\RolePersonEnum;
use App\Filament\Resources\ClientResource\Pages;
use App\Filament\Resources\ClientSimulationHistoryResource\RelationManagers\ClientSimulationHistoryRelationManager;
use App\Filament\Resources\Components\AddressSelect;
use App\Filament\Resources\Components\SpouseSection;
use App\Filament\Resources\WalletResource\RelationManagers\WalletRelationManager;
use App\Models\Person;
use App\Rules\CpfExistsRoleValid;
use App\Rules\EmailAlreadyExists;
use App\Rules\IsCpfCnpjValid;
use App\Traits\PersonRoleManager;
use Filament\Forms;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\Section;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\SpatieMediaLibraryFileUpload;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Support\RawJs;
use Filament\Tables;
use Filament\Tables\Table;

class ClientResource extends Resource
{
    use PersonRoleManager; 
    protected static ?string $model = Person::class;

    protected static ?string $modelLabel = 'Comprador';
    protected static ?string $pluralModelLabel = 'Compradores';

    protected static ?string $navigationIcon = 'heroicon-m-user-group';

    private const Role= RolePersonEnum::CLIENT->value ; 
    public static function form(Form $form): Form
    {
        return $form
        ->schema([
            // Seção de dados do vendedor
            Section::make('Comprador')
                ->schema([
                    TextInput::make('cpf')
                        ->label('CPF ou CNPJ')
                        ->mask(RawJs::make(<<<'JS'
                        $input.length < 15 ? '999.999.999-99' : '99.999.999/9999-99'
                        JS))
                        ->live( true) 
                        ->required()
                        ->extraAttributes(['wire:model.lazy' => 'cpf'])
                        ->rules(
                            [
                            new IsCpfCnpjValid(),
                            fn($component) 
                                => $component->getRecord() && $component->getRecord()->exists ? ['cpf'] 
                                : [new CpfExistsRoleValid(Person::class, self::Role)]
                            ]),
                    TextInput::make('name')
                        ->label('Nome')
                        ->required()
                        ->maxLength(255),
                    TextInput::make('rg')
                        ->label('RG')
                        ->maxLength(255),
                    TextInput::make('phone')
                        ->label('Telefone')
                        ->mask('(99) 99999-9999')
                        ->required()
                        ->tel(), 
                    TextInput::make('email')
                        ->label('E-mail')
                        ->rules(function ($component) {
                            $record = $component->getRecord();
                            return $record && $record->exists
                                ? ['email']
                                : [new EmailAlreadyExists(Person::class, self::Role)];
                        })
                        ->required()
                        ->email(),
                    Select::make('marital_status')
                        ->label('Estado civil')
                        ->options(MaritalStatusEnum::class)
                        ->live()
                        ->reactive()
                        ->afterStateUpdated(fn ($state, $set) => $set('spouse_section_visible', in_array($state, ['married', 'stable union'])))
                        ->required(),
                    Select::make('status')
                        ->label('Status')
                        ->required()
                        ->options(ClientsStatusEnum::class),
                    TextInput::make('profession')
                        ->label('Profissão')
                        ->required(),
                    DatePicker::make('birthdate')
                        ->label('Data de nascimento')
                        ->nullable()
                        ->rules([
                         'before_or_equal:today',
                         'before:' . now()->subYears(18)->format('Y-m-d'),
                        ])
                        ->maxDate(now()),
                        
                    AddressSelect::make('address_id', 'Endereço')

                ])
                ->columns(2),

            // Seção de dados do cônjuge
            SpouseSection::make('Cônjuge'), 
            // Seção de documentos
            Forms\Components\Section::make('Documentos')
                ->schema([
                    SpatieMediaLibraryFileUpload::make('civil_status_doc')
                        ->label('Comprovante de estado civil')
                        ->collection('civil_status_doc')
                        ->acceptedFileTypes(['application/pdf', 'image/*'])
                        ->maxSize(5 * 1024 * 1024)
                        ->multiple()
                        ->columnSpan('full')
                        ->required(),
                    SpatieMediaLibraryFileUpload::make('proof_income')
                        ->label('Comprovante de renda')
                        ->collection('proof_income')
                        ->acceptedFileTypes(['application/pdf', 'image/*'])
                        ->maxSize(5 * 1024 * 1024)
                        ->multiple()
                        ->columnSpan('full')
                        ->required(),
                    SpatieMediaLibraryFileUpload::make('cpf_rg_doc')
                        ->label('RG ou CPF')
                        ->collection('cpf_rg_doc')
                        ->acceptedFileTypes(['application/pdf', 'image/*'])
                        ->maxSize(5 * 1024 * 1024)
                        ->multiple()
                        ->columnSpan('full'),
                    SpatieMediaLibraryFileUpload::make('spouse_cpf_rg_doc')
                        ->label('RG ou CPF do cônjuge')
                        ->collection('spouse_cpf_rg_doc')
                        ->acceptedFileTypes(['application/pdf', 'image/*'])
                        ->maxSize(5 * 1024 * 1024)
                        ->multiple()
                        ->columnSpan('full'),
                    SpatieMediaLibraryFileUpload::make('other_docs')
                        ->label('Outros anexos')
                        ->collection('other_docs')
                        ->acceptedFileTypes(['application/pdf', 'image/*'])
                        ->maxSize(5 * 1024 * 1024)
                        ->multiple(),
                ])
                ->columns(1), 
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->query(
                Person::query()
                ->with('roles')
                ->whereHas( 'roles',function ($query) {
                    $query->where('name', self::Role); 
                })
            )
            ->columns([
                Tables\Columns\TextColumn::make('name')
                    ->searchable(),
                Tables\Columns\TextColumn::make('phone')
                    ->label('Telefone')
                    ->searchable(),
                Tables\Columns\TextColumn::make('email')
                    ->searchable(),
            ])
            ->filters([
                //
            ])
            ->actions([
                Tables\Actions\EditAction::make(),
                Tables\Actions\ViewAction::make(),
            ])
            ->bulkActions(actions: [
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\DeleteBulkAction::make()
                    ->action(function ($records) {
                        $resource = new static(); 
                        $records->each(function ($record) use ($resource) {
                            $resource->customDelete($record); 
                        });
                    }),
                ]),
            ])
            ->emptyStateActions([
                Tables\Actions\CreateAction::make(),
            ]);
    }

    public static function getRelations(): array
    {
        return [
            ClientSimulationHistoryRelationManager::class,
            WalletRelationManager::class,
        ];
    }
    public static function getPages(): array
    {
        return [
            'index' => Pages\ListClients::route('/'),
            'create' => Pages\CreateClient::route('/create'),
            'view' => Pages\ViewClient::route('/{record}'),
            'edit' => Pages\EditClient::route('/{record}/edit'),
        ];
    }

    public static function getNavigationBadge(): ?string
    {
        return static::getModel()::whereHas('roles', function ($query) {
            $query->where('name', self::Role); 
        })->count();
    }

    protected function customDelete($record)
    {
        $person = Person::find($record->id);
        $this->detachRole($person, RolePersonEnum::CLIENT);

    }
}
