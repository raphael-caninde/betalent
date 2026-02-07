<?php

namespace App\Filament\Resources;

use App\Enums\MaritalStatusEnum;
use App\Enums\RolePersonEnum;
use App\Filament\Resources\SellerResource\Pages;
use App\Rules\CpfExistsRoleValid;
use App\Rules\IsCpfCnpjValid;
use App\Traits\PersonRoleManager;
use Filament\Forms\Components\SpatieMediaLibraryFileUpload;
use App\Models\Company;
use App\Models\Person;
use Filament\Forms;
use Filament\Forms\Components\Section;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Support\RawJs;
use Filament\Tables;
use Filament\Tables\Table;
use App\Filament\Resources\Components\AddressSelect;
use App\Filament\Resources\Components\SpouseSection;
use App\Rules\EmailAlreadyExists;

class SellerResource extends Resource
{   
    use PersonRoleManager; 

    protected static ?string $model = Person::class;

    protected static ?string $modelLabel = 'Vendedor';
    protected static ?string $pluralModelLabel = 'Vendedores';

    protected static ?string $navigationIcon = 'heroicon-o-user';

    private const Role= RolePersonEnum::SELLER->value ; 

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                // Seção de dados do vendedor
                Section::make('Vendedor')
                    ->schema([

                        TextInput::make('cpf')
                            ->label('CPF ou CNPJ')
                            ->mask(mask: RawJs::make(<<<'JS'
                            $input.length < 15 ? '999.999.999-99' : '99.999.999/9999-99'
                            JS))
                            ->rules(
                                [
                                new IsCpfCnpjValid(),
                                fn($component) 
                                    => $component->getRecord() && $component->getRecord()->exists ? ['cpf'] 
                                    : [new CpfExistsRoleValid(Person::class, self::Role)]
                                ])
                            ->live( true) 
                            ->required()
                            ->extraAttributes(['wire:model.lazy' => 'cpf']),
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
                        TextInput::make('profession')
                            ->label('Profissão')
                            ->required(),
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
                        Select::make('company_id')
                            ->label('Imobiliária')
                            ->placeholder('Selecione uma imobiliária ou deixe vazio')
                            ->options(Company::query()->orderBy('social_reason')->pluck('social_reason', 'id'))
                        ->searchable(),
                        AddressSelect::make('address_id', 'Endereço')
                            ->required(), 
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
                            ->multiple()
                            ->acceptedFileTypes(['application/pdf', 'image/*'])
                            ->maxSize(5 * 1024 * 1024)
                            ->columnSpan('full')
                            ->required(),
                        SpatieMediaLibraryFileUpload::make('cpf_rg_doc')
                            ->label('RG ou CPF')
                            ->collection('cpf_rg_doc')
                            ->multiple()
                            ->acceptedFileTypes(['application/pdf', 'image/*'])
                            ->maxSize(5 * 1024 * 1024)
                            ->columnSpan('full'),
                        SpatieMediaLibraryFileUpload::make('spouse_cpf_rg_doc')
                            ->label('RG ou CPF do cônjuge')
                            ->collection('spouse_cpf_rg_doc')
                            ->multiple()
                            ->acceptedFileTypes(['application/pdf', 'image/*'])
                            ->maxSize(5 * 1024 * 1024)
                            ->columnSpan('full'),
                        SpatieMediaLibraryFileUpload::make('other_docs')
                            ->label('Outros anexos')
                            ->collection('other_docs')
                            ->multiple()
                            ->acceptedFileTypes(['application/pdf', 'image/*'])
                            ->maxSize(5 * 1024 * 1024)
                            ->columnSpan('full'), 
                        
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
                    ->whereHas('roles', function ($query) {
                        $query->where('name', self::Role); 
                    })      
            )
            ->columns([
                Tables\Columns\TextColumn::make('name')
                    ->label('Nome')
                    ->searchable(),
                Tables\Columns\TextColumn::make('phone')
                    ->label('Telefone')
                    ->searchable(),
                Tables\Columns\TextColumn::make('email')
                    ->label('Email')
                    ->searchable(),
            ])
            ->filters([
                //
            ])
            ->actions([
                Tables\Actions\EditAction::make(),
                Tables\Actions\ViewAction::make()
            ])
            ->bulkActions([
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
            //
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListSeller::route('/'),
            'create' => Pages\CreateSeller::route('/create'),
            'edit' => Pages\EditSeller::route('/{record}/edit'),
            'view' => Pages\ViewSeller::route('/{record}'),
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
        $this->detachRole($person, RolePersonEnum::SELLER);
    }

}
