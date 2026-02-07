<div>
    <style>
        svg {
            display: inline;
        }

        .load-modal {
            opacity: .6 !important;
        }

        .modal-content {
            display: flex;
            align-items: center;
            justify-content: center;
            flex-direction: column-reverse;
            font-size: 30px;
        }
    </style>

    <x-filament::modal
        width="screen"
        id="background-process"
        :close-by-clicking-away="false"
        class="load-modal"
        wire:init="init"
    >
        <div class="modal-content">
            <x-filament::loading-indicator class="h-7"/> Aguarde um momento!
        </div>
    </x-filament::modal>


    <div class="flex">
        <div class="w-1/2 p-2 space-y-2">
            {{ $this->installmentForm }}
            {{ $this->table }}
        </div>
        <div class="w-1/2 p-2 space-y-4">
            {{ $this->compositionForm }}
            {{ $this->trailInfoList }}
        </div>
    </div>
    <div class="mt-6">
        {{ $this->generateTrail }}
    </div>

    <x-filament-actions::modals />
</div>
