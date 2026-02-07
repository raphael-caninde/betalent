<div id="footer" class="bg-trail-dark fs-5 text-white">
    <div class="container container-fluid">
        <footer>
            <div class="d-flex justify-content-between align-items-start flex-column flex-lg-row gap-4 gap-md-5">
                <div>
                    <x-logo width="198" height="auto" color="#FFFFFF" />

                    <address>
                        <div class="d-flex align-items-start gap-2" style="margin-top: 2rem;">
                            <img src="{{ Vite::asset('resources/icons/pin.svg') }}" alt="Localização" aria-hidden="true" style="margin-top: .375rem;">
                            <a href="https://www.google.com/maps/place/R.+Padre+Anchieta,+4501+-+Centro,+Pelotas+-+RS,+96015-420/@-31.7469348,-52.332261,17z/data=!3m1!4b1!4m6!3m5!1s0x9511b57973811971:0x17519085450673fd!8m2!3d-31.7469348!4d-52.3296861!16s%2Fg%2F11v3_1j2n9?entry=ttu&g_ep=EgoyMDI1MTAyNi4wIKXMDSoASAFQAw%3D%3D"
                                title="Ver localização no Google Maps" target="_blank" class="link mb-2">
                                Rua Padre Anchieta, 4501, Centro<br>
                                Pelotas - RS, 96.015-420
                            </a>
                        </div>

                        <div class="mt-4 mt-md-5">
                            <p class="mb-3 mb-md-2">
                                <span class="fw-medium">E-mail: </span> <a class="link" href="mailto:contato@trilha.online">contato@trilha.online</a>
                            </p>
                            <p class="mb-0">
                                <span class="fw-medium">WhatsApp: </span> <a class="link" href="https://api.whatsapp.com/send/?phone=5553991321134" target="_blank">+55 53 99132-1134</a>
                            </p>
                        </div>
                    </address>
                </div>

                <nav class="d-flex flex-column flex-md-row nav-list">
                    <div>
                        <h3 class="fw-bold fs-4 nav-category">Comprador</h3>
                        <ul class="list-unstyled d-flex flex-column gap-4 gap-md-3">
                            <li><a href="https://cria.trilha.online/sobre" class="link" target="_blank">Sobre a Trilha</a></li>
                            <li><a href="{{ route('simulator') }}" class="link">Simulador</a></li>
                            <!-- <li><a href="#" class="link" target="_blank">Imóveis</a></li> -->
                            <li><a href="#" class="link">Guia do <span class="d-block d-md-inline">comprador</span></a></li>
                        </ul>
                    </div>

                    <div>
                        <h3 class="fw-bold fs-4 nav-category">Parceiro</h3>
                        <ul class="list-unstyled d-flex flex-column gap-4 gap-md-3">
                            <li><a href="https://cria.trilha.online/parceiro" class="link" target="_blank">Sobre</a></li>
                            <li><a href="{{ route('site.broker-register') }}" class="link">Faça seu cadastro</a></li>
                            <li><a href="{{ route('site.broker.login.create') }}" class="link">Login</a></li>
                            <li><a href="{{ route('simulator.internal') }}" class="link">Simulador de <span class="d-block d-md-inline">parceiro</span></a></li>
                        </ul>
                    </div>

                    <div>
                        <h3 class="fw-bold fs-4 nav-category">Vendedor</h3>
                        <ul class="list-unstyled">
                            <li><a href="https://cria.trilha.online/proprietario" class="link" target="_blank">Sobre</a></li>
                        </ul>
                    </div>
                </nav>
            </div>

            <hr class="divider">

            <div class="row align-items-center">
                <div class="col-12 col-md-6 text-center text-md-start fw-medium order-2 order-md-1 mt-5 mt-md-0">
                    <p class="mb-3 mb-md-0 lh-base">
                        &copy; {{date('Y')}} - Todos os direitos reservados
                    </p>
                </div>

                <div class="col-12 col-md-6 text-center text-md-end order-1 order-md-2">
                    <div class="social d-flex justify-content-center justify-content-md-end flex-wrap flex-md-nowrap" style="gap: 2rem">
                        <a href="https://api.whatsapp.com/send/?phone=5553991321134&text=" class="text-dark"
                            target="_blank" title="WhatsApp">
                            <img src="{{ Vite::asset('resources/icons/socials/whatsapp.svg') }}" width="32" height="32" alt="WhatsApp">
                        </a>
                        <a href="mailto:contato@trilha.online" class="text-dark" title="E-mail">
                            <img src="{{ Vite::asset('resources/icons/socials/email.svg') }}" width="32" height="32" alt="E-mail">
                        </a>
                        <a href="https://open.spotify.com/show/1JUZki7m9KOEgqtlbRu5dl?si=5690ba22c273410a"
                            class="text-dark" target="_blank" title="Spotify">
                            <img src="{{ Vite::asset('resources/icons/socials/spotify.svg') }}" width="32" height="32" alt="Spotify">
                        </a>
                        <a href="https://www.youtube.com/@trilha.online" class="text-dark" target="_blank" title="YouTube">
                            <img src="{{ Vite::asset('resources/icons/socials/youtube.svg') }}" width="32" height="32" alt="YouTube">
                        </a>
                        <a href="https://www.facebook.com/trilhapelotas" class="text-dark" target="_blank" title="Facebook">
                            <img src="{{ Vite::asset('resources/icons/socials/facebook.svg') }}" width="32" height="32" alt="Facebook">
                        </a>
                        <a href="https://www.instagram.com/trilha.online/" class="text-dark" target="_blank" title="Instagram">
                            <img src="{{ Vite::asset('resources/icons/socials/instagram.svg') }}" width="32" height="32" alt="Instagram">
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    </div>
</div>

<style>
    #footer {
        padding: 2.5rem .5rem;
    }

    #footer .divider {
        border: 1px solid #FFFFFF;
        opacity: 0.3;
        margin: 2.75rem 0;
    }

    #footer .nav-list {
        gap: 2rem;
    }

    #footer .nav-category {
        margin-bottom: 1.5rem;
    }

    #footer .link {
        text-decoration: none;
        color: #FFFFFF;

        &:hover {
            font-weight: 600;
            border-bottom: 2px solid rgba(255, 255, 255, 0.5);
        }
    }

    @media (min-width: 768px) {
        #footer {
            padding: 11.25rem 0 10rem 0;
        }

        #footer .nav-list {
            gap: 3.75rem;
        }

        #footer .nav-category {
            margin-bottom: 2.5rem;
        }

        #footer .divider {
            margin: 8.75rem 0 5.125rem 0;
        }
    }
</style>