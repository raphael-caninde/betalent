@php
    $images = $property->getMedia("image");
    $count = $images->count();

    if ($count === 1) {
        $sliderClass = 'swiffy-slider slider-nav-visible slider-nav-round slider-nav-sm';
    } elseif ($count === 2) {
        $sliderClass = 'swiffy-slider slider-item-show2 slider-nav-visible slider-nav-round slider-nav-sm';
    } else {
        $sliderClass = 'swiffy-slider slider-item-show3 slider-nav-visible slider-nav-round slider-nav-sm slider-nav-autoplay slider-nav-autopause';
    }


@endphp

<x-site.template.app title="{{ $property['enterprise']['name'] }}  {{ $property['name'] }}" navClass="bg-white">
    <script>
        async function copyShareLink(button) {
            const link = button.dataset.link;
            const originalHTML = button.innerHTML;

            try {
                await navigator.clipboard.writeText(link);

                button.classList.add("copied");
                button.innerHTML = 'Link copiado <i class="fa-solid fa-check"></i>';

                setTimeout(() => {
                    button.classList.remove("copied");''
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
                <div class="">
                    <div id="propertySlider" class="{{ $sliderClass }} slider-indicators-outside" @if($count > 2)  data-slider-nav-autoplay-interval="3000" @endif>
                        <ul class="slider-container">
                            @foreach($property->getMedia("image") as $media)
                                <li class="@if ($loop->first) active @endif h-6">
                                    <img loading="lazy" src="{{ $media->getUrl('gallery') }}" class="d-block w-100 carousel-img" alt="{{ $property['name'] }}">
                                </li>
                            @endforeach
                        </ul>

                        <button type="button" class="slider-nav" aria-label="Go left"></button>
                        <button type="button" class="slider-nav slider-nav-next" aria-label="Go left"></button>

                        <div class="slider-indicators">
                            @foreach($property->getMedia("image") as $media)
                                <button class="@if ($loop->first) active @endif" aria-label="Go to slide"></button>
                            @endforeach
                        </div>
                    </div>
                </div>
                <div class="container">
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
                                    <a href="{{ url('/empreendimento/' . $property['enterprise']['slug']) }}">{{ $property['name'] }}</a>
                                </li>
                            </ol>
                        </nav>
                    </div>


                    <div>
                        <div class="d-flex align-items-center justify-content-between pb-4">
                            <h1 class="title-name">{{ $property['name'] }}</h1>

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
                                    {{ $property['enterprise']['address']['neighborhood'] }}, {{ $property['enterprise']['address']['city']['description'] }}/{{ $property['enterprise']['address']['city']['state'] }}
                                </p>
                            </div>


                            <div class="d-flex align-items-center gap-2">
                                <img src="{{ Vite::asset('resources/icons/home.svg') }}" alt="home">
                                <p>{{ $property['enterprise']['constructionCompany']['name'] ?? '' }}</p>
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
                        {!! $property['description'] !!}
                    </p>

                    <div class="d-flex flex-wrap container-icons">
                        @if($features['square_meter']['active']) <x-site.enterprise-feature icon="fa-solid fa-ruler-combined" label="{{ $features['square_meter']['label'] }} m²"/> @endif
                        @if($features['bedroom_number']['active']) <x-site.enterprise-feature icon="fa-solid fa-bed" label="{{ $features['bedroom_number']['label'] }}"/> @endif
                        @if($features['bathroom_number']['active']) <x-site.enterprise-feature icon="fa-solid fa-toilet" label="{{ $features['bathroom_number']['label'] }}"/> @endif
                        @if($features['suites_number']['active']) <x-site.enterprise-feature icon="fa-solid fa-sink" label="{{ $features['suites_number']['label'] }}"/> @endif
                        @if($features['grill']['active']) <x-site.enterprise-feature icon="fa-solid fa-fire" label="{{ $features['grill']['label'] }}"/> @endif
                        @if($features['balcony']['active']) <x-site.enterprise-feature icon="fa-solid fa-chair" label="{{ $features['balcony']['label'] }}"/> @endif
                        @if($features['parking_number']['active']) <x-site.enterprise-feature icon="fa-solid fa-car" label="{{ $features['parking_number']['label'] }}"/> @endif
                        @if($features['solar_position']['active']) <x-site.enterprise-feature icon="fa-solid fa-sun" label="{{ $features['solar_position']['label'] }}"/> @endif
                    </div>

                    <hr class="section-divider">

                    @if (!empty($property['enterprise']['description']))
                        <div class="container-about-enterprise">
                            <h3 class="title pb-4 pb-md-5">Sobre o empreendimento</h3>
                            {!! $property['enterprise']['description'] !!}
                        </div>
                    @endif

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
                </div>

                <div class="col-4 d-none d-lg-block col-simulator-float">
                    <div class="shadow-sm rounded-5 container-simulator ms-auto">
                        <h3 class="title-calc-simulator">Cálculo aproximado</h3>

                        <p class="subtitle-calc-simulator">
                            <b>Tempo</b> de trilha:
                            <i class="fa-solid fa-circle-question fs-5" data-bs-toggle="tooltip" data-bs-placement="top" title="Quantidade de parcelas em que você vai pagar a entrada."></i>
                        </p>

                        <div class="pl-3">
                            <p class="text-green"> 24 meses</p>
                        </div>
                        <br>

                        <p class="subtitle-calc-simulator">
                            <b>Parcela mensal</b> aproximada:
                            <i class="fa-solid fa-circle-question fs-5" data-bs-toggle="tooltip" data-bs-placement="top" title="Este é o valor mensal aproximado que você irá pagar para comprar este imóvel."></i>
                            </p>
                            <div class="text-green mb-4">
                                <span> R$ {{ $installmentValue }} </span>
                            </div>

                            <hr class="section-divider">

                            <livewire:enterprise-trail-simulator componentId="1" :property-id="$property->id" />
                        </div>

                        <div class="text-light card-info rounded-5 ms-auto">
                            <div class="container-liked">
                                <p class="title-liked">Gostou do imóvel?</>
                                <p class="description-liked">Então entre em contato com a<br /> nossa equipe!</p>


                                    <a href="https://api.whatsapp.com/send/?phone=5553991321134&text=" title="Abrir conversa no WhatsApp" class="btn btn-support d-inline-flex align-items-center justify-content-center gap-2 fw-medium" target="_blank">
                                    Agendar visita
                                    <img src="{{ Vite::asset('resources/icons/whats-green.svg') }}" alt="whatssapp">
                                    <a />

                                <!-- <a href="https://lp.trilha.online/lista" target="_blank" class="btn-reserve">
                                    Reservar imóvel
                                    <img src="{{ Vite::asset('resources/icons/house-circle-check.svg') }}" alt="house-circle-check">
                                </a> -->
                            </div>
                        </div>
                </div>
            </div>

             <div class="">
                <h3 class="title mb-3">Localização</h3>

                <div class="d-flex gap-3 align-items-center container-address">
                    <i class="fa-solid fa-location-dot" style="color: #7D808A;"></i>
                    <p class="text-address">
                        {{ $property['enterprise']['address']['street'] }}, {{ $property['enterprise']['address']['number'] }}. Bairro {{ $property['enterprise']['address']['neighborhood'] }}
                    </p>
                </div>

                @isset($property['enterprise']['latitude'])
                    <div class="row container-map">
                        <div class="col-12">
                            <x-site.maps latitude="{{ $property['enterprise']['latitude'] }}" longitude="{{ $property['enterprise']['longitude'] }}"/>
                        </div>
                    </div>
                @endisset
            </div>


            <div class="d-block d-lg-none shadow-sm list-trail-simulator rounded-5 container-simulator">
                <h3 class="title-calc-simulator">Cálculo aproximado</h3>
                    <div class="d-flex flex-column flex-sm-row justify-content-sm-between">
                        <div>
                            <p class="subtitle-calc-simulator">
                                <b>Tempo</b> de trilha:
                                <i class="fa-solid fa-circle-question fs-5" data-bs-toggle="tooltip" data-bs-placement="top" title="Quantidade de parcelas em que você vai pagar a entrada."></i>
                            </p>

                            <div class="pl-3">
                                <p class="text-green"> 24 meses</p>
                            </div>
                        </div>
                        <div>
                            <p class="subtitle-calc-simulator">
                                <b>Parcela mensal</b> aproximada:
                                <i class="fa-solid fa-circle-question fs-5" data-bs-toggle="tooltip" data-bs-placement="top" title="Este é o valor mensal aproximado que você irá pagar para comprar este imóvel."></i>
                            </p>
                            <div class="text-green mb-4">
                                <span> R$ {{ $installmentValue }} </span> <span>/mês</span>
                            </div>
                        </div>
                    </div>

                    <hr class="section-divider">

                    <livewire:enterprise-trail-simulator :component-id="2" :property-id="$property->id" />
            </div>

            <div class="d-block d-lg-none text-light card-info rounded-5 mb-5">
                <div class="container-liked">
                    <p class="title-liked">Gostou do imóvel?</>
                    <p class="description-liked">Então entre em contato com a nossa equipe!</p>

                    <div class="d-grid gap-2">
                             <a href="https://api.whatsapp.com/send/?phone=5553991321134&text=" title="Abrir conversa no WhatsApp" class="btn btn-support d-inline-flex align-items-center justify-content-center gap-2 fw-medium" target="_blank">
                        Agendar visita
                                <img src="{{ Vite::asset('resources/icons/whats-green.svg') }}" alt="whatssapp">
                            </a>
                        <!-- <a href="https://lp.trilha.online/lista" target="_blank" class="btn-reserve">
                            Reservar imóvel
                            <img src="{{ Vite::asset('resources/icons/house-circle-check.svg') }}" alt="house-circle-check">
                        </a> -->
                    </div>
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

        .title-name {
            font-size: 1.75rem;
            font-weight: 600;
            line-height: 100%;
            color: #1C1C1C;
            margin: 0;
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

        .col-simulator-float {
            position: relative;
            right: 0;
            z-index: 2;
            margin-top: -170px;
            padding-bottom: 2.8rem;
        }

        .container-simulator {
            margin: 0 0 2.8rem 0;
            border: 1px solid #eaeaea;
            background-color: #fff;
            color: #000;
            padding: 2rem;
            max-width: 360px;
            width: 100%;
        }

        .title-calc-simulator {
            font-size: 1.5rem;
            font-weight: 600;
            margin: 0;
            margin-bottom: 2rem;
        }

        .subtitle-calc-simulator {
            font-size: 1rem;
            font-weight: 400;
            margin: 0;
            margin-bottom: 0.5rem;
            color: #000;
        }

        .text-green {
            font-size: 1.5rem;
            font-weight: 700;
            color: #4EA259;
        }


        .card-info {
            background-color: #000d45;
            max-width: 360px;
            width: 100%;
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
            padding: 0.9rem 1.25rem;
            gap: 8px;
        }

        .container-address-header {
            margin-bottom: 3.35rem;
            gap: 24px;
        }

        .container-address-header p {
            margin: 0;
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
            color:#000000;
            margin: 0;
            padding-bottom: 2.5rem;
        }

        .section-divider {
            border: none;
            border: 1px solid #D9D9D9;
            margin: 0;
        }

        .btn-support {
            background-color: transparent;
            border: 1px solid #4EA259;
            border-radius: 2rem;
            color: #4EA259;
            padding: .9375rem 1.25rem;
            font-size: 1rem;

            &:hover {
                border: 1px solid #4EA259;
                color: #4EA259;
            }
        }

        .swiffy-slider .slider-indicators {
            display: flex;
            justify-content: center;
            gap: 0.5rem;
        }

        .swiffy-slider .slider-indicators button {
            width: 9px;
            height: 9px;
            border-radius: 50%;
            background-color: #BEC0CC;
            border: none;
            opacity: 1;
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

        .carousel-img {
                height: 420px;
                object-fit: cover;
        }

        @media (max-width: 768px) {
            .carousel-img {
                height: 370px;
            }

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

            .container-developments {
                padding: 2rem 0 2rem 0;
            }

            .breadcrumb-item a {
                font-size: 0.75rem;
            }

             .text-green span:last-child {
                color: #323232;
                font-size: 1rem;
                font-weight: 400;
             }
        }


        @media (max-width: 991px) {
            .container-simulator {
                margin: 0 0 3rem 0;
                max-width: 100%;
            }

            .card-info {
                margin-right: 0%;
                max-width: 100%;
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

            .container-property-root {
                padding-top: 5rem;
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
