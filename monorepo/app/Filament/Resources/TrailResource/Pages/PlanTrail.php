<?php

namespace App\Filament\Resources\TrailResource\Pages;

use App\Filament\Resources\TrailResource;
use App\Models\Trail;
use App\Services\Trail\TrailServiceContract;
use Filament\Actions\Concerns\InteractsWithActions;
use Filament\Actions\Contracts\HasActions;
use Filament\Forms\Concerns\InteractsWithForms;
use Filament\Forms\Contracts\HasForms;
use Filament\Infolists\Concerns\InteractsWithInfolists;
use Filament\Infolists\Contracts\HasInfolists;
use Filament\Pages\Concerns\InteractsWithFormActions;
use Filament\Resources\Pages\Page;
use Filament\Support\Enums\MaxWidth;
use Livewire\Attributes\On;

class PlanTrail extends Page implements HasForms, HasActions, HasInfolists
{
    use InteractsWithFormActions;
    use InteractsWithForms;
    use InteractsWithActions;
    use InteractsWithInfolists;

    protected static string $resource = TrailResource::class;

    protected static string $view = 'filament.resources.trail-resource.pages.trail-planner';

    protected static ?string $title = 'Planejador de Trilha';

    public ?array $data = [];

    public ?Trail $record = null;

    public bool $showPreview = false;
    private TrailServiceContract $trailService;

    public function boot(
        TrailServiceContract $trailService,
    ): void {
        if ($this->record->ticket()->count()) {
            $this->redirectRoute('filament.admin.resources.trails.view', $this->record->id);
        }

        $this->trailService = $trailService;
    }

    #[On('updatePlanTable')]
    public function mount(): void
    {
        $this->record = Trail::find($this->record['id']);
    }

    public function getMaxContentWidth(): MaxWidth
    {
        return MaxWidth::FitContent;
    }
}
