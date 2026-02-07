<?php

namespace App\Filament\Resources;

use App\Filament\Resources\SplitResource\Pages;
use App\Filament\Resources\SplitResource\RelationManagers;
use App\Models\Split;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Infolists\Components\TextEntry;
use Filament\Infolists\Infolist;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class SplitResource extends Resource
{
    protected static ?string $model = Split::class;
    protected static ?string $modelLabel = 'Pagamento';
    protected static ?string $pluralModelLabel = 'Pagamentos';

    protected static ?string $navigationIcon = 'heroicon-o-rectangle-stack';

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('ticket.id')
                    ->numeric()
                    ->sortable(),
                Tables\Columns\TextColumn::make('status')
                    ->searchable(),
                Tables\Columns\TextColumn::make('type')
                    ->label('Tipo')
                    ->searchable(),
                Tables\Columns\TextColumn::make('method')
                    ->label('Metodo')
                    ->searchable(),
                Tables\Columns\TextColumn::make('value')
                    ->formatStateUsing(fn (string $state): string => number_format($state, 2, ',', '.'))
                    ->label('Valor')
                    ->prefix('R$ ')
                    ->searchable(),
                Tables\Columns\TextColumn::make('created_at')
                    ->label('Data de criação')
                    ->dateTime()
                    ->sortable(),
                Tables\Columns\TextColumn::make('gateway')
                    ->searchable(),
            ])
            ->defaultSort('created_at', 'desc')
            ->filters([
                //
            ])
            ->actions([
                Tables\Actions\ViewAction::make(),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    //Tables\Actions\DeleteBulkAction::make(),
                ]),
            ])
            ->emptyStateActions([
            ]);
    }

    public static function infolist(Infolist $infolist): Infolist
    {
        return $infolist
            ->schema([
                TextEntry::make('ticket.trail.client.name')->label('Nome cliente'),
                TextEntry::make('ticket.trail.property.name')->label('Propriedade'),
                TextEntry::make('ticket.trail.property.enterprise.name')->label('Empreendimento'),
                TextEntry::make('status')->label('Status'),
                TextEntry::make('type')->label('Tipo'),
                TextEntry::make('method')->label('Método'),
                TextEntry::make('value')->label('Valor')->prefix('R$ ')
                    ->formatStateUsing(fn (string $state): string => number_format($state, 2, ',', '.')),
                TextEntry::make('gateway')->label('Gateway'),
                TextEntry::make('updated_at')->label('Data de atualização')
                    ->formatStateUsing(fn (string $state): string => now()->parse($state)->format('d/m/Y h:i:s')),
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
            'index' => Pages\ListSplits::route('/'),
            'splits-mensais' => Pages\MonthlySplits::route('splits-mensais')
        ];
    }
}
