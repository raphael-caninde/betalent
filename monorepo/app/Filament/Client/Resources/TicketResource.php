<?php

namespace App\Filament\Client\Resources;

use App\Enums\TicketStatusEnum;
use App\Filament\Client\Resources\TicketResource\Pages;
use App\Filament\Client\Resources\TicketResource\RelationManagers;
use App\Models\Ticket;
use App\Models\TicketType;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Columns\SelectColumn;
use Filament\Tables\Table;
use Filament\Infolists;
use Filament\Infolists\Infolist;

class TicketResource extends Resource
{
    protected static ?string $model = Ticket::class;
    protected static ?string $modelLabel = 'Boleto';
    protected static ?string $pluralModelLabel = 'Boletos';

    protected static ?string $navigationIcon = 'heroicon-s-ticket';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([]);
    }

    public static function infolist(Infolist $infolist): Infolist
    {
        return $infolist
            ->schema([
                Infolists\Components\TextEntry::make('value')->label('Valor')->prefix('R$ '),
                Infolists\Components\TextEntry::make('payment_url')->label('Boleto'),
                Infolists\Components\TextEntry::make('status')->label('Situação'),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('number')
                    ->label('Número')
                    ->numeric()
                    ->sortable(),
                Tables\Columns\TextColumn::make('ticket_type.description')
                    ->label('Tipo de boleto')
                    ->sortable()
                    ->searchable(),
                Tables\Columns\TextColumn::make('value')
                    ->label('Valor')
                    ->prefix('R$ ')
                    ->numeric()
                    ->sortable(),
                Tables\Columns\TextColumn::make('payment_url')
                    ->url(fn (Ticket $record): ?string => $record->payment_url ?? null, true)
                    ->formatStateUsing(fn (string $state): string => "Visualizar boleto")
                    ->color('success')
                    ->label('Boleto')
                    ->searchable(),
                Tables\Columns\TextColumn::make('payment_date')
                    ->label('Data do pagamento')
                    ->dateTime()
                    ->sortable(),
                Tables\Columns\TextColumn::make('status')
                    ->badge(),
                Tables\Columns\TextColumn::make('due_date')
                    ->label('Data de vencimento')
                    ->date()
                    ->sortable(),

            ])
            ->filters([
                //
            ])
            ->actions([
                //Tables\Actions\EditAction::make(),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\DeleteBulkAction::make(),
                ]),
            ])
            ->emptyStateActions([
                //Tables\Actions\CreateAction::make(),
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
            'index' => Pages\ListTickets::route('/'),
            'view' => Pages\ViewTicket::route('/{record}'),
            //'create' => Pages\CreateTicket::route('/create'),
            //'edit' => Pages\EditTicket::route('/{record}/edit'),
        ];
    }
}
