<?php

namespace App\Filament\Resources\TicketResource\RelationManagers;

use App\Models\Ticket;
use Filament\Tables\Actions\Action;
use Filament\Forms\Form;
use Filament\Resources\RelationManagers\RelationManager;
use Filament\Tables;
use Filament\Tables\Columns\ViewColumn;
use Filament\Tables\Table;

class TicketRelationManager extends RelationManager
{
    protected static string $relationship = 'ticket';
    protected static ?string $title = 'Parcelas';

    public function table(Table $table): Table
    {
        return $table
            ->recordTitleAttribute('id')
            ->columns([
                Tables\Columns\TextColumn::make('number')
                    ->label('Número')
                    ->numeric()
                    ->sortable(),
                Tables\Columns\TextColumn::make('status')
                    ->badge(),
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
                // Tables\Columns\TextColumn::make('payment_date')
                //     ->label('Data do pagamento')
                //     ->dateTime()
                //     ->sortable(),
                Tables\Columns\TextColumn::make('due_date')
                    ->label('Data de vencimento')
                    ->date()
                    ->sortable(),
            ])
            ->filters([
                //
            ])
            // ->headerActions([
            //     Tables\Actions\CreateAction::make(),
            // ])
            ->actions([
                Tables\Actions\EditAction::make(),
                Tables\Actions\DeleteAction::make(),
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
}
