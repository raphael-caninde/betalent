<?php

namespace App\Filament\Resources;

use App\Filament\Resources\ConstructionCompanyResource\Pages;
use App\Models\ConstructionCompany;
use App\Rules\IsCpfCnpjValid;
use App\Traits\PersonRoleManager;
use Filament\Forms\Components\Section;
use Filament\Forms\Components\SpatieMediaLibraryFileUpload;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Support\RawJs;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Validation\Rules\Unique;

class ConstructionCompanyResource extends Resource
{
    use PersonRoleManager; 
    protected static ?string $model = ConstructionCompany::class;

    protected static ?string $modelLabel = 'Construtora';
    protected static ?string $pluralModelLabel = 'Construtoras';

    protected static ?string $navigationIcon = 'heroicon-m-user-group';


    public static function form(Form $form): Form
    {
        return $form
        ->schema([
            // Seção de dados do vendedor
            Section::make('Construtora')
                ->schema([
                    TextInput::make('cnpj')
                        ->label('CNPJ')
                        ->mask(RawJs::make('99.999.999/9999-99'))
                        ->live( true) 
                        ->extraAttributes(['wire:model.lazy' => 'cnpj'])
                        ->rules(
                            [
                            new IsCpfCnpjValid(),
                            ])
                            ->unique(ignoreRecord: true, modifyRuleUsing: function (Unique $rule) {
                                return $rule;
                            }),
                    TextInput::make('name')
                        ->label('Nome')
                        ->required()
                        ->maxLength(255),
                    TextInput::make('phone')
                        ->label('Telefone')
                        ->mask('(99) 99999-9999')
                        ->tel(), 
                    TextInput::make('email')
                        ->label('E-mail')
                        ->unique(ignoreRecord: true, modifyRuleUsing: function (Unique $rule) {
                            return $rule;
                        })
                        ->email(),
                    SpatieMediaLibraryFileUpload::make('logo')
                        ->label('Logo')
                        ->collection('logo')
                        ->image()
                        ->visibility('public')
                        ->imageEditor()
                        ->imageCropAspectRatio('16:9')
                        ->imageResizeTargetWidth('1920')
                        ->imageResizeTargetHeight('1080')
                        ->columnSpanFull(),

                ])
                ->columns(2),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('name')
                    ->searchable(),
                Tables\Columns\TextColumn::make('phone')
                    ->label('Telefone')
                    ->searchable(),
                Tables\Columns\TextColumn::make('email')
                    ->searchable(),
                Tables\Columns\TextColumn::make('cnpj')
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
                ]),
            ])
            ->emptyStateActions([
                Tables\Actions\CreateAction::make(),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListConstructions::route('/'),
            'create' => Pages\CreateConstruction::route('/create'),
            'view' => Pages\ViewConstruction::route('/{record}'),
            'edit' => Pages\EditConstruction::route('/{record}/edit'),
        ];
    }
    public static function getNavigationBadge(): ?string
    {
        return static::getModel()::count();
    }

    public static function getRelations(): array
    {
        return [
            //
        ];
    }
}
