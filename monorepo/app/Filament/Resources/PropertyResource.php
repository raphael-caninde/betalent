<?php

namespace App\Filament\Resources;

use App\Enums\PropertyStatusEnum;
use App\Filament\Resources\Components\AddressSelect;
use App\Filament\Resources\PropertyResource\Pages;
use App\Models\Company;
use App\Models\Enterprise;
use App\Models\Person;
use App\Models\Property;
use Filament\Forms\Components\RichEditor;
use Filament\Forms\Components\Section;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\SpatieMediaLibraryFileUpload;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Support\RawJs;
use Filament\Tables;
use Filament\Tables\Columns\SelectColumn;
use Filament\Tables\Table;
use Illuminate\Support\Str;
use Leandrocfe\FilamentPtbrFormFields\Money;


class PropertyResource extends Resource
{

    protected static ?string $model = Property::class;

    protected static ?string $modelLabel = 'Imóvel';
    protected static ?string $pluralModelLabel = 'Imóveis';

    protected static ?string $navigationIcon = 'heroicon-m-home';

    public static function form(Form $form): Form
    {

        return $form
            ->columns(1)
            ->schema([
                    Section::make('Imóvel')
                        ->schema([
                            TextInput::make('id')
                                ->label('Código')
                                ->disabled()
                                ->hiddenOn('create')
                                ->formatStateUsing(fn ($state) => self::formatState($state)),
                            Select::make('enterprise_id')
                                ->label('Empreendimento')
                                ->relationship('enterprise', 'name', fn ($query) => $query->orderBy('name'))
                                ->getOptionLabelFromRecordUsing(fn (Enterprise $record) => "{$record->name}")
                                ->required()
                                ->reactive(),
                            AddressSelect::make('address_id')
                                ->label('Endereço')
                                ->hidden(fn ($get) =>
                                    Enterprise::find($get('enterprise_id'))?->name !== 'Avulsos'
                                ),
                            Select::make('seller_id')
                                ->label('Proprietário')
                                ->options(
                                    Person::whereHas('roles', function ($query) {
                                        $query->where('name', 'Seller');
                                    })->orderBy('name')->pluck('name', 'id')
                                )
                                ->searchable()
                                ->required(),
                            TextInput::make('name')
                                ->label('Unidade')
                                ->hint('401-C')
                                ->required()
                                ->maxLength(255)
                                ->live(debounce: 200)
                                ->afterStateUpdated(fn ($state, callable $set) => $set('slug', Str::slug($state))),
                            TextInput::make('slug')
                                ->required()
                                ->unique(Property::class, 'slug', null, true),
                            Select::make('status')
                                ->label('Status')
                                ->options(PropertyStatusEnum::class)
                                ->required(),
                            Select::make(name: 'company_id')
                                ->label('Captador')
                                ->required()
                                ->relationship(name: 'company', titleAttribute: null, modifyQueryUsing: fn ($query) => $query->orderBy('fantasy_name'))
                                ->getOptionLabelFromRecordUsing(fn (Company $record) => " {$record->fantasy_name} - {$record->social_reason}"),
                            Money::make('value')
                                ->label('Valor do imóvel')
                                ->dehydrateMask(false)
                                ->required(),
                            Money::make('projected_value')
                                ->label('Valor projetado (Utilizado no calculo da Trilha)')
                                ->required(),
                            TextInput::make('square_meter')
                                ->label('Metros Quadrados')
                                ->hint('55.02')
                                ->mask(RawJs::make(<<<'JS'
                                    $input.length > 5 ? '999.99' : '99.99'
                                JS))
                                ->required(),
                            TextInput::make('solar_position')
                                ->label('Posição Solar')
                                ->required()
                                ->maxLength(255),
                            TextInput::make('floor')
                                ->label('Andar')
                                ->required()
                                ->numeric(),
                            TextInput::make('grill')
                                ->label('Churrasqueira')
                                ->required()
                                ->numeric(),
                            TextInput::make('balcony')
                                ->label('Sacada')
                                ->required()
                                ->numeric(),
                            TextInput::make('parking_number')
                                ->label('Nº de Vagas')
                                ->required()
                                ->numeric(),
                            TextInput::make('bedroom_number')
                                ->label('Nº de Quartos')
                                ->required()
                                ->numeric(),
                            TextInput::make('bathroom_number')
                                ->label('Nº de Banheiros')
                                ->required()
                                ->numeric(),
                            TextInput::make('suites_number')
                                ->label('Nº de Suites')
                                ->required()
                                ->numeric(),
                            TextInput::make('photo_url')
                                ->placeholder('https://www.trilha.online')
                                ->label('Link de Fotos'),
                        ])
                        ->columns(2),
                        // Documentos
                    Section::make('Documentos')
                        ->schema([
                            SpatieMediaLibraryFileUpload::make('registration')
                                ->label('Matricula')
                                ->multiple()
                                ->collection('registration')
                                ->acceptedFileTypes(['application/pdf', 'image/*'])
                                ->visibility('public')
                                ->maxSize(10240)
                                ->columnSpanFull(),
                            SpatieMediaLibraryFileUpload::make('docs')
                                ->label('Negativa de condomino, sanep e IPTU')
                                ->collection('docs')
                                ->acceptedFileTypes(['application/pdf', 'image/*'])
                                ->visibility('public')
                                ->maxSize(10240)
                                ->multiple()
                                ->columnSpanFull(),
                            SpatieMediaLibraryFileUpload::make('other_docs')
                                ->label('Outros documentos')
                                ->collection('other_docs')
                                ->acceptedFileTypes(['application/pdf', 'image/*'])
                                ->visibility('public')
                                ->maxSize(10240)
                                ->multiple()
                                ->columnSpanFull(),
                        ])
                        ->columns( 2),
                    // Página do imovel 
                    Section::make('Da página do imóvel')
                        ->schema([
                            RichEditor::make('description')
                            ->label('Descrição')
                            ->columnSpanFull(),
                            SpatieMediaLibraryFileUpload::make('image')
                                ->label('Fotos')
                                ->image()
                                ->collection('image')
                                ->visibility('public')
                                ->multiple()
                                ->maxSize(10240)
                                ->imageEditor()
                                ->imageCropAspectRatio('16:9')
                                ->imageResizeTargetWidth('1920')
                                ->imageResizeTargetHeight('1080')
                                ->columnSpanFull(),
                            SpatieMediaLibraryFileUpload::make('property_video')
                                ->label('Video')
                                ->image()
                                ->collection('property_video')
                                ->visibility('public')
                                ->multiple()
                                ->maxSize(102400)
                                ->imageEditor()
                                ->columnSpanFull(),
                            Select::make('features')
                                ->label('Características')
                                ->relationship('features', 'description')
                                ->preload()
                                ->multiple(),
                        ])
                        ->columns( 2)

            ]);
    }

    public static function table(Table $table): Table
    {


        return $table
            ->columns([
                Tables\Columns\TextColumn::make('id')
                    ->label('Código')
                    ->sortable()
                    ->searchable(query: function ($query, string $search) {
                        return $query->where('properties.id', 'like', "%{$search}%");
                    })
                    ->formatStateUsing(fn ($state) => self::formatState($state)),
                Tables\Columns\TextColumn::make('enterprise.name')
                    ->label('Empreendimento')
                    ->sortable()
                    ->searchable(),
                Tables\Columns\TextColumn::make('seller.name')
                    ->label('Proprietário')
                    ->sortable()
                    ->searchable(),
                Tables\Columns\TextColumn::make('name')
                    ->label('Unidade')
                    ->searchable(query: function ($query, string $search) {
                        return $query->where('properties.name', 'like', "%{$search}%");
                    }),
                SelectColumn::make('status')
                    ->options(PropertyStatusEnum::class),
                Tables\Columns\TextColumn::make('created_at')
                    ->label('Data de criação')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                Tables\Columns\TextColumn::make('updated_at')
                    ->label('Data de atualização')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                //
            ])
            ->actions([
                Tables\Actions\EditAction::make(),
                Tables\Actions\ViewAction::make(),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\DeleteBulkAction::make(),
                ]),
            ])
            ->emptyStateActions([
                Tables\Actions\CreateAction::make(),
            ])
            ->defaultSort(function ($query, $direction) {
                return $query
                    ->select('enterprises.*', 'properties.*')
                    ->join('enterprises', 'enterprises.id', '=', 'properties.enterprise_id')
                    ->orderBy('enterprises.name');
            });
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
            'index' => Pages\ListProperties::route('/'),
            'create' => Pages\CreateProperty::route('/create'),
            'edit' => Pages\EditProperty::route('/{record}/edit'),
            'view' => Pages\ViewProperty::route('/{record}'),
        ];
    }

    public static function getNavigationBadge(): ?string
    {
        return static::getModel()::count();
    }

    public static function formatState($state): string
    {
        return $state < 100 ? str_pad($state, 3, '0', STR_PAD_LEFT) : (string)$state;
    }

}
