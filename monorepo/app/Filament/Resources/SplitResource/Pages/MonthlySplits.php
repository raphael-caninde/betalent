<?php

namespace App\Filament\Resources\SplitResource\Pages;

use App\Filament\Resources\SplitResource;
use App\Models\Ticket;
use App\Tables\Columns\CompositionsInfoColumn;
use Carbon\Carbon;
use Filament\Forms\Components\Select;
use Filament\Resources\Pages\Page;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Concerns\InteractsWithTable;
use Filament\Tables\Contracts\HasTable;
use Filament\Tables\Enums\FiltersLayout;
use Filament\Tables\Filters\Filter;
use Filament\Tables\Grouping\Group;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Str;

class MonthlySplits extends Page implements HasTable
{
    use InteractsWithTable;

    protected static string $resource = SplitResource::class;

    protected static string $view = 'filament.resources.split-resource.pages.monthly-splits';

    protected static ?string $title = 'Splits do Mês';

    public static function table(Table $table): Table
    {
        $query = Ticket::with('trail.client')->with('split');

        $monthQuery = Ticket::join('splits', 'splits.ticket_id', '=', 'tickets.id')
            ->whereNull('tickets.deleted_at')
            ->distinct()
            ->pluck('tickets.due_date');

        $array = $monthQuery->mapWithKeys(function ($date) {
            $carbonDate = Carbon::parse($date);
            return [$date => $carbonDate->translatedFormat('F') . " / " . $carbonDate->format('Y')];
        })->toArray();

        return $table
            ->query($query)
            ->groups([
                Group::make('trail.person.name')
                    ->label('')
                    ->getTitleFromRecordUsing(fn (Ticket $record): string => Str::upper($record->trail->person->name) . ' - Pag: ' . $record->id)
                    ->collapsible()
            ])
            ->defaultGroup('trail.client.name')
            ->groupingSettingsHidden()
            ->columns([
                TextColumn::make('due_date')
                    ->label('Vencimento')
                    ->dateTime('d/m/Y'),
                TextColumn::make('value')
                    ->label('Valor')
                    ->money('BRL'),
                TextColumn::make('ticket_type_id')
                    ->label('Tipo')
                    ->formatStateUsing(function (string $state): string {
                        return match ($state) {
                            '1' => 'Reforço',
                            '2' => 'Parcela'
                        };
                    })
                    ->color(function (string $state): string {
                        return match ($state) {
                            '1' => 'warning',
                            '2' => 'primary'
                        };
                    })
                    ->badge(),
                IconColumn::make('payment_url')
                    ->label('Comprovante')
                    ->icon('heroicon-o-link')
                    ->color('success')
                    ->url(function (?string $state): ?string {
                        if (! $state) {
                            return null;
                        }

                        return $state;
                    })
                    ->openUrlInNewTab(),
                CompositionsInfoColumn::make('split')
                    ->label('Composição'),
            ])
            ->filters([
                Filter::make('Due Date')
                    ->form([
                        Select::make('due_date')
                            ->label('Selecione o mês')
                            ->options($array)
                            ->default(Carbon::now()->firstOfMonth()->addDays(9)->format('Y-m-d'))
                    ])
                    ->query(function (Builder $query, array $data) {
                        if ($data['due_date']) {
                            $query->where('due_date', $data['due_date']);
                        }
                    }),
            ], layout: FiltersLayout::AboveContent);
    }

    public static function getPages(): array
    {
        return [
            'monthly_split' => MonthlySplits::route('/listagem-mensal')
        ];
    }
}
