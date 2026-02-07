<?php

namespace App\Filament\Resources\ClientSimulationHistoryResource\RelationManagers;

use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\RelationManagers\RelationManager;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class ClientSimulationHistoryRelationManager extends RelationManager
{
    protected static string $relationship = 'client_simulation_history';

    public function form(Form $form): Form
    {
        return $form
            ->schema([]);
    }

    public function table(Table $table): Table
    {
        return $table
            ->heading('Simulações')
            ->description('Informações das simulações realizadas pelo cliente')
            ->columns([
                Tables\Columns\TextColumn::make('property_value')
                    ->label('Valor base imóvel')
                    ->prefix('R$ ')
                    ->numeric()
                    ->sortable()
                    ->searchable(),
                Tables\Columns\TextColumn::make('monthly_income')
                    ->label('Renda Mensal')
                    ->prefix('R$ ')
                    ->numeric()
                    ->sortable()
                    ->searchable(),
                Tables\Columns\TextColumn::make('installment_number')
                    ->label('Tempo de trilha')
                    ->sortable()
                    ->searchable(),
                Tables\Columns\TextColumn::make('act_value')
                    ->label('Valor de ato')
                    ->prefix('R$ ')
                    ->numeric()
                    ->sortable()
                    ->searchable(),
                Tables\Columns\TextColumn::make('balloon_total')
                    ->label('Total de reforços')
                    ->sortable()
                    ->searchable(),
                Tables\Columns\TextColumn::make('balloon_value')
                    ->label('Valor dos reforços')
                    ->prefix('R$ ')
                    ->numeric()
                    ->sortable()
                    ->searchable(),
                Tables\Columns\TextColumn::make('installment_expectation')
                    ->label('Valor parcela esperada')
                    ->prefix('R$ ')
                    ->numeric()
                    ->sortable()
                    ->searchable(),
            ])
            ->filters([
                //
            ])
            ->headerActions([
            ])
            ->actions([
            ])
            ->bulkActions([
            ])
            ->emptyStateActions([
            ]);
    }
}
