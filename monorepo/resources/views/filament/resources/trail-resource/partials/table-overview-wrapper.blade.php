<div>
@php
    $record = $getRecord();
    $overviewData = $record && isset($record->overviewData) ? $record->overviewData : [];
@endphp
    
    @livewire('trail-overview-component', [
        'overviewData' => $overviewData,
    ])
</div>