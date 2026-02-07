@php
    $firstImage = $property->getMedia('image')->first();
@endphp

<div class="">
    <a href="{{ $property->showRoute }}" class="card card-property text-decoration-none">
        @if($firstImage)
            <img
                class="card-img"
                src="{{ $firstImage->getUrl('thumb') }}"
                alt="{{ $property['name'] }}"
            />
        @endif

        <div class="d-flex flex-column gap-3 card-info">
            <p class="card-subtitle">
                <i class="fa-solid fa-location-dot fs-6" style="color: #7D808A;"></i>
                {{ $property['address']['neighborhood'] . ' ' . $property['address']['city']['description'] . ', ' . $property['address']['city']['state'] }}
            </p>

            <p class="card-title text-truncate">{{ $property['name'] }}</p>

            <div class="d-flex justify-content-between">
                @if ($property["square_meter"])
                    <div><i class="fa-solid fa-ruler-combined"></i>
                        {{ $property['square_meter'] }}<span class="sqrt-meters">m²</span>
                    </div>
                @endif
                @if ($property["bedroom_number"])
                    <div><i class="fa-solid fa-bed"></i> {{ $property['bedroom_number'] }}</div>
                @endif
                @if ($property['bathroom_number'])
                    <div><i class="fa-solid fa-toilet"></i> {{ $property['bathroom_number'] }}</div>
                @endif
                @if ($property["parking_number"])
                    <div><i class="fa-solid fa-car"></i> {{ $property['parking_number'] }}</div>
                @endif
            </div>

            <div class="d-flex justify-content-between">
                <p class="card-price">
                    R$ {{ $property->calculatedInstallment ?? 0 }}
                    <span class="indicator fs-6">/mês</span>
                </p>
            </div>
        </div>
    </a>
</div>
