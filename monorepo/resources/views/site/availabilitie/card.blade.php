<div class="col-md-4 card-list" style="min-width: 384px; max-width: 384px;">
    <a href="{{ $enterprise->showRoute }}" class="card card-property border-0 text-decoration-none" style="border-radius: 30px; background-color: rgba(0, 0, 0, 0.05); box-shadow: 0px 2px 10px rgba(0, 0, 0, 0.15);">
        @if($enterprise->hasMedia('image'))
            <img class="card-img" style="border-radius: 18px" src="{{ $enterprise->getFirstMediaUrl('image') }}" alt="{{ $enterprise['name'] }}">
        @endif
        
        <div class="card-body mb-3" style="display: flex;gap: 12px; flex-direction: column;">
            <p class="card-title text-truncate">{{ $enterprise['name'] }}</p>
            <p class="card-subtitle">
                <i class="fa-solid fa-location-dot fs-6" style="color: #664ea7;"></i>
                {{ $enterprise['address']['neighborhood'] . ' ' . $enterprise['address']['city']['description'] . ', ' . $enterprise['address']['city']['state'] }}
            </p>
            <p class="card-subtitle mt-1" style="color: #00000061;">
                Entregue em {{ $enterprise->delivery_year}}
            </p>
        </div>
    </a>
</div>