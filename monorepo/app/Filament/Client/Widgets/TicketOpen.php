<?php

namespace App\Filament\Client\Widgets;

use App\Enums\TicketStatusEnum;
use App\Filament\Client\Resources\TicketResource;
use App\Models\Ticket;
use Filament\Tables;
use Filament\Tables\Table;
use Filament\Widgets\TableWidget as BaseWidget;

class TicketOpen extends BaseWidget
{
    protected int | string | array $columnSpan = 'full';
    protected static ?string $heading = 'Aguardando pagamento';

    protected static ?int $sort = 2;

    public function table(Table $table): Table
    {
        return $table
            ->query(
                TicketResource::getEloquentQuery()
                ->whereNotNull('payment_url')
                ->whereStatus(TicketStatusEnum::WAYT_PAYMENT->value)
                ->listTicketsAuthClient()
            )
            ->defaultPaginationPageOption(5)
            ->defaultSort('created_at', 'desc')
            ->columns([
                Tables\Columns\TextColumn::make('number')
                    ->label('Número')
                    ->numeric()
                    ->sortable(),
                Tables\Columns\TextColumn::make('ticket_type.description')
                    ->label('Tipo de boleto')
                    ->sortable()
                    ->searchable(),
//                Tables\Columns\TextColumn::make('trail.property.name')
//                    ->label('Propriedade')
//                    ->sortable()
//                    ->searchable(),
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
            ->actions([
//                Tables\Actions\Action::make('open')
//                    ->url(fn (Order $record): string => OrderResource::getUrl('edit', ['record' => $record])),
            ]);
    }

}
