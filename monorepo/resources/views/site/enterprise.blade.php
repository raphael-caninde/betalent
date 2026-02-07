@php
    $images = $enterprise->getMedia("images");
    $count = $images->count();

    if ($count === 1) {
        $sliderClass = 'swiffy-slider slider-nav-visible slider-nav-round slider-nav-sm';
    } elseif ($count === 2) {
        $sliderClass = 'swiffy-slider slider-item-show2 slider-nav-visible slider-nav-round slider-nav-sm';
    } else {
        $sliderClass = 'swiffy-slider slider-item-show3 slider-nav-visible slider-nav-round slider-nav-sm slider-nav-autoplay slider-nav-autopause';
    }


@endphp

<x-site.template.app title="{{ $enterprise['name'] }}" navClass="bg-white">
    <script>
        async function copyShareLink(button) {
            const link = button.dataset.link;
            const originalHTML = button.innerHTML;

            try {
                await navigator.clipboard.writeText(link);

                button.classList.add("copied");
                button.innerHTML = 'Link copiado <i class="fa-solid fa-check"></i>';

                setTimeout(() => {
                    button.classList.remove("copied");
                    ''
                    button.innerHTML = originalHTML;
                }, 8000);
            } catch (error) {
                console.error("Erro ao copiar:", error);
            }
        }

        document.addEventListener('DOMContentLoaded', () => {
            const sliderEl = document.getElementById('propertySlider');
            if (!sliderEl) return;

            const counterEl = document.getElementById('photo-counter');
            const indicatorButtons = Array.from(sliderEl.querySelectorAll('.slider-indicators > button'));
            const total = indicatorButtons.length;
            if (!counterEl || total === 0) return;

            const updateCounter = () => {
                // pega a bolinha ativa
                const activeIdx = indicatorButtons.findIndex(btn => btn.classList.contains('active'));
                const idx = activeIdx >= 0 ? activeIdx + 1 : 1;
                counterEl.textContent = `${idx}/${total} - Fotos`;
            };

            // inicializa
            updateCounter();

            const observer = new MutationObserver(updateCounter);
            indicatorButtons.forEach(btn => observer.observe(btn, { attributes: true, attributeFilter: ['class'] }));

            // 2) Como redundância, após clique nas setas, atualiza com pequeno delay
            sliderEl.querySelectorAll('.slider-nav').forEach(btn => {
                btn.addEventListener('click', () => setTimeout(updateCounter, 60));
            });

            // 3) Se quiser também garantir em ambientes com autoplay muito rápido/lento:
            const intervalAttr = sliderEl.getAttribute('data-slider-nav-autoplay-interval');
            if (intervalAttr) {
                const ms = parseInt(intervalAttr, 10) || 3000;
                // atualização “de conferência” levinha
                setInterval(updateCounter, ms + 30);
            }
        });
    </script>

    <div class="section-data-white container-property-root">
        <div class="pb-4">
            <div class="w-100 position-relative">
                <div id="propertySlider" class="{{ $sliderClass }} slider-indicators-outside" @if($count > 2)  data-slider-nav-autoplay-interval="3000" @endif>
                    <ul class="slider-container">
                        @foreach($enterprise->getMedia("images") as $media)
                            <li class="@if ($loop->first) active @endif h-6">
                                <img loading="lazy" src="{{ $media->getUrl('gallery') }}" class="d-block w-100 carousel-img" alt="{{ $enterprise['name'] }}">
                            </li>
                        @endforeach
                    </ul>

                    <button type="button" class="slider-nav" aria-label="Go left"></button>
                    <button type="button" class="slider-nav slider-nav-next" aria-label="Go left"></button>

                    <div class="slider-indicators">
                        @foreach($enterprise->getMedia("images") as $media)
                            <button class="@if ($loop->first) active @endif" aria-label="Go to slide"></button>
                        @endforeach
                    </div>
                </div>

                <div class="container pt-1">
                    <button id="photo-counter" class="btn-photo-counter">1/{{ $count }} - Fotos</button>
                </div>
            </div>
        </div>
        <div class="container">
            <div class="row">
                    <div class="col">
                        <div class="container-breadcrumb">
                                <nav aria-label="breadcrumb">
                                    <ol class="breadcrumb">
                                        <li class="breadcrumb-item">
                                            <a href="{{ route('site') }}">Home - Imóveis disponíveis</a>
                                        </li>
                                        <li class="breadcrumb-item active" aria-current="page">
                                            <a>{{ $enterprise['name'] }}</a>
                                        </li>
                                    </ol>
                                </nav>
                            </div>

                            <div>
                                <div class="d-flex align-items-center justify-content-between pb-4">
                                    <h1 class="title-name">{{ $enterprise['name'] }}</h1>

                                    <button
                                        id="btnShare"
                                        class="btn-share d-none d-sm-block"
                                        type="button"
                                        data-link="{{ url()->current() }}"
                                        onclick="copyShareLink(this)"
                                    >
                                        Compartilhar
                                        <img src="{{ Vite::asset('resources/icons/share.svg') }}" alt="compartilhar">
                                    </button>
                                </div>

                                <div class="d-flex flex-column flex-md-row container-address-header">
                                    <div class="d-flex align-items-center gap-2">
                                        <i class="fa-solid fa-location-dot" style="color: #5D5D5D;"></i>
                                        <p>
                                            {{ $enterprise['address']['neighborhood'] }}, {{ $enterprise['address']['city']['description'] }}/{{ $enterprise['address']['city']['state'] }}
                                        </p>
                                    </div>


                                    <div class="d-flex align-items-center gap-2">
                                        <img src="{{ Vite::asset('resources/icons/home.svg') }}" alt="home">
                                        <p>{{ $enterprise['constructionCompany']['name'] ?? '' }}</p>
                                    </div>

                                </div>

                                <button
                                    id="btnShare"
                                    class="btn-share d-block d-sm-none"
                                    type="button"
                                    data-link="{{ url()->current() }}"
                                    onclick="copyShareLink(this)"
                                    >
                                        Compartilhar
                                        <img src="{{ Vite::asset('resources/icons/share.svg') }}" alt="compartilhar">
                                    </button>
                            </div>

                            <p class="text-sutitle">
                                {!! $enterprise['description'] !!}
                            </p>

                            @if(!empty($features))
                                <div class="container-features">
                                    <h3 class="title pb-4 pb-md-5">Características:</h3>

                                    <div class="d-flex flex-wrap gap-3">
                                        @foreach($features as $feature)
                                            <span class="features-badge">{{ $feature['label'] }}</span>
                                        @endforeach
                                    </div>
                                </div>
                            @endif

                            <hr class="section-divider" style="margin-bottom: 3.125rem;">

                            <div style="margin-bottom: 5rem;">
                                <h2 class="title" style="margin-bottom: 2rem;">Unidades disponíveis</h2>
                                @foreach($properties as $property)
                                <div class="available-unit-card mb-4">
                                <div class="unit-info">
                                    <p class="fs-5" style="color: #474646; margin: 0;">
                                        <span class="fw-bold">{{ $property['name'] }}</span>
                                        &nbsp;|&nbsp; {{ $property['bedroom_number'] ?? '-' }} {{ Str::plural('Dorm', $property['bedroom_number'] ?? 0) }}
                                        &nbsp;|&nbsp; {{ $property['bathroom_number'] ?? '-' }} {{ Str::plural('Banheiro', $property['bathroom_number'] ?? 0) }}
                                        &nbsp;|&nbsp; {{ $property['parking_number'] ?? '-' }} {{ Str::plural('Vaga', $property['parking_number'] ?? 0) }}
                                        &nbsp;|&nbsp; <span class="fw-bold"> R$ {{ $property['value'] }}</span>/mês
                                    </p>
                                    <div class="ms-auto text-nowrap">
                                        <a href="{{$property['showRoute']}}" class="fs-6 fw-medium see-property-btn btn rounded-pill">Ver imovel</a>
                                    </div>
                                </div>
                            </div>
                        @endforeach
                    </div>
                </div>

                <div class="col-3 d-none d-lg-block col-card-float">
                    <div class="text-center shadow-sm list-trail-simulator rounded-5 container-waiting">
                        <h3 class="title-calc-simulator text-center lh-base">Não encontrou a unidade que você procurava?</h3>
                        <p>Acesse a lista de espera do empreendimento.</p>
                        <a href="https://cria.trilha.online/lista-de-espera" target="_blank" class="btn waiting-btn rounded-pill">Lista de espera</a>
                        <p style="font-size: .75rem; margin-top: 2rem;">Assim que encontrarmos um imóvel pra você, entraremos em contato.</p>
                    </div>
                </div>
            </div>

            <div class="">
                <h3 class="title mb-3">Localização</h3>

                <div class="d-flex gap-3 align-items-center container-address">
                    <i class="fa-solid fa-location-dot" style="color: #7D808A;"></i>
                    <p class="text-address">
                        {{ $enterprise['address']['street'] }}, {{ $enterprise['address']['number'] }}. Bairro {{ $enterprise['address']['neighborhood'] }}
                    </p>
                </div>

                @isset($enterprise['latitude'])
                <div class="row container-map">
                    <div class="col-12">
                        <x-site.maps latitude="{{ $enterprise['latitude'] }}" longitude="{{ $enterprise['longitude'] }}" />
                    </div>
                </div>
                @endisset
            </div>


            <div class="d-block d-lg-none mx-auto text-light enterprise-list rounded-5 mb-5" style="background-color: #000d45;">
                <div class="container-liked">
                    <h3 class="title-calc-simulator text-center lh-base">Não encontrou a unidade que você procurava?</h3>
                    <p>Acesse a lista de espera do empreendimento.</p>
                    <a href="https://cria.trilha.online/lista-de-espera" target="_blank" class="btn waiting-btn rounded-pill">Lista de espera</a>
                    <p style="font-size: .75rem; margin-top: 2rem;">Assim que encontrarmos um imóvel pra você, entraremos em contato.</p>
                </div>
            </div>

            <hr class="section-divider">

            <div class="container-developments">
                <div class="development-property">
                    @include('site.development-property-carousel', [
                    'enterpriseProperty' => $enterprises,
                    'title' => 'Conheça outros empreendimentos',
                    'container' => false
                    ])
                </div>
            </div>
        </div>
    </div>

    <style>
        .container-property-root {
            padding-top: 6.7rem;
        }

        .carousel-img {
            height: 420px;
            object-fit: cover;
        }

        .btn-photo-counter {
            background-color: transparent;
            border: 1px solid #D5D5D5;
            color: #5D5D5D;
            font-size: 1rem;
            font-weight: 500;
            gap: 0.5rem;
            border-radius: 16px;
            padding: 1rem;
        }

        .container-breadcrumb {
            margin-bottom: 3rem;
        }

        .breadcrumb {
            flex-wrap: nowrap;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        .breadcrumb-item {
            display: flex;
            align-items: center;
        }


        .breadcrumb-item a {
            text-decoration: none;
            color: #979797;
            font-size: 1rem;
            white-space: normal;
            word-break: break-word;
            overflow-wrap: anywhere;
        }

        .breadcrumb-item.active a {
            color: #664EA7;
        }

        .container-address-header {
            margin-bottom: 3.35rem;
            gap: 24px;
        }

        .container-address-header p {
            margin: 0;
        }

        .title {
            font-size: 1.5rem;
            font-weight: 500;
            color:#313131;
            margin: 0;
        }

        .text-sutitle {
            font: 1rem;
            font-weight: 400;
            color: #5D5D5D;
            margin: 0 0 3rem 0;
            text-align: justify;
        }

        .unit-info {
            border-radius: 2rem;
            padding: 1rem 1.5rem;
            display: flex;
            justify-content: between;
            flex-direction: column;
            align-items: center;
            gap: 1.5rem;
            background-color: #F6F6F6;
        }

        .unit-info .ms-auto {
            width: 100%;
            text-align: center;
        }

        .unit-info .ms-auto a {
            width: 100%;
            max-width: 25rem;
        }

        @media (min-width: 768px) {
            .unit-info {
                border-radius: 9999px;
                flex-direction: row;
            }

            .unit-info .ms-auto {
                width: auto;
                text-align: center;
            }
        }

        .title-name {
            font-size: 1.75rem;
            font-weight: 600;
            line-height: 100%;
            color: #1C1C1C;
            margin: 0;
        }

        .btn-number {
            background-color: transparent;
            border: 1px solid #D5D5D5;
            color: #5D5D5D;
            font-size: 1rem;
            font-weight: 500;
            gap: 0.5rem;
            border-radius: 16px;
            padding: 1rem;
        }

        .btn-share {
            background-color: transparent;
            border: 1px solid #7D808A;
            color: #64666D;
            font-size: 1.25rem;
            font-weight: 500;
            gap: 0.5rem;
            border-radius: 32px;
            padding: 0.9rem 1.25rem;
            transition: all 0.3s ease;
        }

        .btn-share.copied {
            border: 1px solid #4EA259;
            color: #4EA259;
        }

        .btn-share.copied img {
            filter: brightness(0) invert(1);
        }

        .container-waiting {
            max-width: 22.375rem;
            background-color: #000D45;
            color: #fff;
            padding: 2rem;
        }

        .title-calc-simulator {
            font-size: 1.5rem;
            font-weight: 600;
            margin: 0;
            margin-bottom: 1rem;
        }

        .subtitle-calc-simulator {
            font-size: 1rem;
            font-weight: 600;
            margin: 0;
            margin-bottom: 0.5rem;
            color: #000;
        }

        .text-green {
            font-size: 1.5rem;
            font-weight: 700;
            color: #4EA259;
        }

        .waiting-btn,
        .see-property-btn {
            font-size: 1.25rem;
            background-color: #4EA259;
            color: #fff;

            &:hover {
                background-color: #4EA259;
                color: #fff;
            }
        }

        .waiting-btn {
            padding: .9375rem 1.25rem;
        }

        .see-property-btn {
            padding: .5rem 1.25rem;
        }

        .container-liked {
            display: flex;
            flex-direction: column;
            justify-content: center;
            gap: 16px;
            padding: 2.75rem;
            text-align: center;
        }

        .title-liked {
            font-size: 1.5rem;
            font-weight: 600;
            margin: 0;
            padding-bottom: 1rem;
        }

        .description-liked {
            font-size: 1rem;
            font-weight: 400;
            margin: 0;
            padding-bottom: 2rem;
        }

        .btn-reserve {
            display: flex;
            justify-content: center;
            background-color: var(--bs-purple);
            color: #fff;
            font-size: 1.25rem;
            font-weight: 500;
            text-decoration: none;
            border-radius: 32px;
            padding: 0.9rem 2.6rem;
            gap: 8px;
        }

        .container-icons {
            gap: 2rem 5.3rem;
            margin-bottom: 3rem;
        }

        .container-about-enterprise {
            padding-bottom: 3.125rem;
            margin-top: 4.25rem;
        }

        .container-about-enterprise p {
            font: 1rem;
            font-weight: 400;
            color: #5D5D5D;
            margin-top: 0;
            text-align: justify;
        }

        .container-features {
            margin-bottom: 4rem;
        }

        .features-badge {
            border-radius: 16px;
            background-color: #F6F6F6;
            color: #484848;
            padding: 0.5rem 1.5rem;
            font-size: 1.125rem;
        }

        .container-address {
            margin-bottom: 3.75rem;
        }

        .text-address {
            font: 1rem;
            font-weight: 400;
            color: #5D5D5DD5;
            margin: 0;
        }

        .container-map {
            margin-bottom: 3.75rem;
        }

        .container-developments {
            padding: 2.75rem 0 3rem 0;
        }

        .title-developments {
            font-size: 2rem;
            font-weight: 400;
            color: #000000;
            margin: 0;
            padding-bottom: 2.5rem;
        }

        .section-divider {
            border: none;
            border: 1px solid #D9D9D9;
            margin: 0;
        }

        @media (min-width: 769px) {
            .col-card-float {
                position: relative;
                right: 0;
                z-index: 2;
                margin-top: -170px;
                padding-bottom: 2.8rem;
            }
        }

        @media (max-width: 768px) {
            .title {
                font-size: 1.125rem;
            }

            .container-address-header {
                margin-bottom: 1rem;
                gap: 9px;
            }

            .text-sutitle {
                margin-bottom: 2rem;
            }

            .container-icons {
                margin-bottom: 2rem;
            }

            .container-about-enterprise {
                padding-bottom: 2rem;
            }

            .container-features {
                margin-bottom: 2rem;
            }

            .features-badge {
                font-size: 1rem;
            }

            .container-address {
                margin-bottom: 1rem;
            }

            .container-map {
                margin-bottom: 2rem;
            }

            container-developments {
                padding: 2rem 0 2rem 0;
            }

            .carousel-img {
                height: 370px;
            }
        }

        @media (max-width: 576px) {
            .btn-share {
                width: 100%;
                margin-bottom: 1rem;
            }

            .carousel-img {
                height: 390px;
            }

            .btn-photo-counter {
                position: absolute;
                bottom: 0;
                background-color: white;
                font-size: 0.75rem;
                padding: 8px 10px;
            }

        }
    </style>
</x-site.template.app>
