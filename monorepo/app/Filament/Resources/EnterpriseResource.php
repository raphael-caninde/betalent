<?php

namespace App\Filament\Resources;

use App\Filament\Resources\EnterpriseResource\Pages\CreateEnterprise;
use App\Filament\Resources\EnterpriseResource\Pages\EditEnterprise;
use App\Filament\Resources\EnterpriseResource\Pages\ListEnterprises;
use App\Filament\Resources\EnterpriseResource\Pages\ViewEnterprise;
use App\Models\Address;
use App\Models\City;
use App\Models\Company;
use App\Models\ConstructionCompany;
use App\Models\Enterprise;
use Filament\Forms\Components\RichEditor;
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
use Illuminate\Support\Str;
use Leandrocfe\FilamentPtbrFormFields\Money;

class EnterpriseResource extends Resource
{
    protected static ?string $model = Enterprise::class;
    protected static ?string $modelLabel = 'Empreendimento';
    protected static ?string $pluralModelLabel = 'Empreendimentos';
    protected static ?string $navigationIcon = 'heroicon-s-building-office-2';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Toggle::make('show_site')
                    ->label('Mostrar na home')
                    ->onColor('success')
                    ->offColor('danger')
                    ->columnSpanFull(),
                Toggle::make('show_availabilitie')
                    ->label('Mostrar nas disponibilidades')
                    ->onColor('success')
                    ->offColor('danger')
                    ->columnSpanFull(),
                Select::make('address_id')
                    ->label('Endereço')
                    ->required()
                    ->relationship(name: 'address', titleAttribute: null)
                    ->getOptionLabelFromRecordUsing(fn (Address $record) => " {$record->city->description} - {$record->street} - {$record->neighborhood}")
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
                TextInput::make('name')
                    ->label('Nome condominio')
                    ->required()
                    ->maxLength(255)
                    ->live(debounce: 200)
                    ->afterStateUpdated(fn ($state, callable $set) => $set('slug', Str::slug($state))),
                TextInput::make('slug')
                    ->required()
                    ->unique(Enterprise::class, 'slug', null, true),
                Select::make('feature.description')
                    ->label('Características')
                    ->relationship(name: 'features', titleAttribute: 'description')
                    ->preload()
                    ->multiple(),
                Select::make('construction_id')
                    ->label('Construtora')
                    ->relationship(name: 'constructionCompany', titleAttribute: 'name', modifyQueryUsing: fn ($query) => $query->orderBy('name'))
                    ->getOptionLabelFromRecordUsing(fn (ConstructionCompany $record) => "{$record->name}"),
                Select::make('company_id')
                    ->label('Proprietário')
                    ->relationship(name: 'company', titleAttribute: null, modifyQueryUsing: fn ($query) => $query->orderBy('fantasy_name')) 
                    ->getOptionLabelFromRecordUsing(fn (Company $record) => " {$record->fantasy_name}")
                    ->createOptionForm([
                        TextInput::make('fantasy_name')
                            ->label('Nome fantasia')
                            ->required()
                            ->minLength(3)
                            ->maxLength(255),
                        SpatieMediaLibraryFileUpload::make('image')
                            ->label('Logo')
                            ->image()
                            ->visibility('public')
                            ->imageEditor()
                            ->imageResizeTargetWidth('100')
                            ->imageResizeTargetHeight('100')
                            ->columnSpanFull(),
                    ]),
                Money::make('unity_media_value')
                    ->label('Valor médio da unidade')
                    ->dehydrateMask(false)
                    ->required(),
                TextInput::make('latitude')
                    ->label('Latitude')
                    ->required(),
                TextInput::make('longitude')
                    ->label('Longitude')
                    ->required(),
                TextInput::make('units')
                    ->label('Unidades disponíveis')
                    ->numeric()
                    ->required(),
                TextInput::make('delivery_year')
                    ->label('Ano de Entrega:')
                    ->integer()
                    ->mask('9999')
                    ->minLength(4)
                    ->maxLength(4)
                    ->required(),
                SpatieMediaLibraryFileUpload::make('cover_image')
                    ->label('Foto de capa do empreendimento')
                    ->image()
                    ->collection('image')
                    ->visibility('public'),
                Section::make('Propriedades')
                    ->description('De acordo com os valores inseridos, a formatação na página será diferente!')
                    ->columns([
                        'sm' => 2,
                        'xl' => 4,
                    ])
                    ->schema([
                        TextInput::make('units_min_size')
                            ->label('Tamanho mínimo m2')
                            ->numeric()
                            ->rules(['integer', 'min:0'])
                            ->minValue(0)
                            ->maxValue(99999)
                            ->required(),
                        TextInput::make('units_max_size')
                            ->label('Tamanho máximo m2')
                            ->numeric()
                            ->minValue(0)
                            ->maxValue(99999)
                            ->rules(['integer', 'min:0'])
                            ->required(),
                        TextInput::make('units_min_bedroom')
                            ->label('Mínimo de quartos')
                            ->numeric()
                            ->minValue(0)
                            ->maxValue(99999)
                            ->rules(['integer', 'min:0'])
                            ->required(),
                        TextInput::make('units_max_bedroom')
                            ->label('Máximo de quartos')
                            ->numeric()
                            ->minValue(0)
                            ->maxValue(99999)
                            ->rules(['integer', 'min:0'])
                            ->required(),
                        TextInput::make('units_min_bathroom')
                            ->label('Mínimo de banheiros')
                            ->numeric()
                            ->minValue(0)
                            ->maxValue(99999)
                            ->rules(['integer', 'min:0'])
                            ->required(),
                        TextInput::make('units_max_bathroom')
                            ->label('Máximo de banheiros')
                            ->numeric()
                            ->minValue(0)
                            ->maxValue(99999)
                            ->rules(['integer', 'min:0'])
                            ->required(),
                        TextInput::make('units_min_bathroom_suites')
                            ->label('Mínimo de suítes')
                            ->numeric()
                            ->minValue(0)
                            ->maxValue(99999)
                            ->rules(['integer', 'min:0'])
                            ->required(),
                        TextInput::make('units_max_bathroom_suites')
                            ->label('Máximo de suítes')
                            ->numeric()
                            ->minValue(0)
                            ->maxValue(99999)
                            ->rules(['integer', 'min:0'])
                            ->required(),
                        TextInput::make('units_min_parking')
                            ->label('Mínimo de vagas de garagem')
                            ->numeric()
                            ->minValue(0)
                            ->maxValue(99999)
                            ->rules(['integer', 'min:0'])
                            ->required(),
                        TextInput::make('units_max_parking')
                            ->label('Máximo de vagas de garagem')
                            ->numeric()
                            ->minValue(0)
                            ->maxValue(99999)
                            ->rules(['integer', 'min:0'])
                            ->required(),
                    ])
                    ->collapsible(),
                RichEditor::make('description')
                    ->label('Descrição')
                    ->required()
                    ->columnSpanFull(),
                RichEditor::make('sub_description')
                    ->helperText('Este texto irá aparecer na página do Empreendimento entre o título/endereço e as características(quartos, banheiros, vagas) do empreendimento')
                    ->label('Sub Descrição')
                    ->required()
                    ->columnSpanFull(),
                SpatieMediaLibraryFileUpload::make('images')
                    ->label('Imagens')
                    ->image()
                    ->collection('images')
                    ->visibility('public')
                    ->multiple()
                    ->imageEditor()
                    ->imageCropAspectRatio('16:9')
                    ->imageResizeTargetWidth('1920')
                    ->imageResizeTargetHeight('1080')
                    ->columnSpanFull(),
                SpatieMediaLibraryFileUpload::make('presentation')
                    ->label('Apresentação do Empreendimento')
                    ->collection('presentation')
                    ->visibility('public')
                    ->acceptedFileTypes(types: ['application/pdf'])
                    ->maxSize(50 * 1024)
                    ->columnSpan('full'),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('name')
                    ->label('Nome condominio')
                    ->sortable()
                    ->searchable(),
                TextColumn::make('units')
                    ->label('Unidades Disponíveis')
                    ->sortable()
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
                ViewAction::make(),
            ])
            ->bulkActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ])
            ->emptyStateActions([
                CreateAction::make(),
            ])
            ->defaultSort(function ($query, $direction) {
                $query->orderBy('name');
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
            'index' => ListEnterprises::route('/'),
            'create' => CreateEnterprise::route('/create'),
            'edit' => EditEnterprise::route('/{record}/edit'),
            'view' => ViewEnterprise::route('/{record}'),
        ];
    }

    public static function getNavigationBadge(): ?string
    {
        return static::getModel()::count();
    }
}
