@props(['property'])

@php
  $firstImage = $property['media'][0]['original_url'] ?? '/img/default.jpg';
  $city = $property['address']['city']['description'] ?? '';
  $neighborhood = $property['address']['neighborhood'] ?? '';
@endphp

<div class="card-root-custom radius-lg overflow-hidden">
  <img src="{{ $firstImage }}" class="card-img-top card-img-fixed" alt="{{ $property['name'] }}">

  <div class="card-container-custom">
    <div>
      <h1 class="card-title-custom">{{ $property['name'] }}</h1>

      <hr class="card-divider">

      <div class="d-flex justify-content-between align-items-center">
        <div class="d-flex align-items-center gap-2">
            <i class="fa-solid fa-location-dot me-1" style="color: #7D808A;"></i>
            <p class="card-address">
              {{ $neighborhood }}, <br> {{ $city }}
            </p>
        </div>

          <a href="{{ $property['showRoute'] }}" class="btn-to-know rounded-pill align-self-start">
            Conhecer
            <img src="{{ Vite::asset('resources/icons/arrow-up-right.svg') }}" width="24" height="24" alt="arrow-up-right">
          </a>
      </div>
    </div>
  </div>
</div>

<style>
    .card-root-custom {
        border-radius: 32px;
        border: 0.79px solid #5D5D5D80;
        max-width: 350px;
    }

    .card-container-custom {
        display: flex;
        flex-direction: column;
        padding: 1.875rem 1.5rem;
    }

  .card-img-fixed {
    height: 420px;
    object-fit: cover;
    object-position: center;
    width: 100%;
  }

  .card-title-custom {
    font-size: 1.5rem;
    font-weight: 700;
    color: var(--bs-purple);
  }

    .card-divider {
        width: 3.4rem;
        height: 1px;
        background-color: #797979;
        border: none;
    }


  .card-address {
    font-size: 1rem;
    font-weight: 400;
    color: #7D808A;
    white-space: normal;
    word-break: break-word;
    margin: 0;
  }

    .btn-to-know {
        background-color: transparent;
        border: 1px solid var(--bs-purple);
        border-radius: 2rem;
        color: var(--bs-purple);
        padding: .5rem 1.06rem;
        font-size: 1rem;
        text-decoration: none;
    }
</style>
