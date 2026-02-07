<div class="pt-5 pb-4" style="background-color: #26305A">
    <div class="container container-fluid pt-4">
        <footer class="justify-content-between align-items-center pb-4">
            <div class="text-center pb-5 mb-5">
                <h1 class="track-logo fw-bold">
                    <img src="{{ Vite::asset('resources/images/trilha-white.png') }}" alt="Logo" width="140"
                        height="auto">
                </h1>
            </div>
            <div class="footer-sections">
                <div class="text-start">
                    <span class="fw-bold fs-4">Simulador</span>
                    <div class="text-start footer-text">
                        <a href="{{ route('simulator') }}"
                            class="link-offset-2 link-underline link-underline-opacity-0 text-white fs-5">
                            Descubra o seu <br> poder de compra
                        </a>
                    </div>
                </div>
                <div class="footer-text">
                    <span class="fw-bold fs-4">FAQ</span>
                    <br>
                    <a href="{{ route('site.about') }}"
                        class="link-offset-2 link-underline link-underline-opacity-0 text-white fs-5">Acesse o painel de
                        <br>
                        dúvidas frequêntes</a>
                </div>

                <div class="footer-text" style="width: 100%; max-width: 260px;">
                    <span class="fw-bold fs-4">Sobre a Trilha</span>
                    <br>
                    <a href="{{ route('site.about') }}"
                        class="link-offset-2 link-underline link-underline-opacity-0 text-white fs-5">Saiba mais sobre o
                        nosso negócio</a>
                </div>
                <div class="footer-text">
                    <span class="fw-bold fs-4">Fale com a gente</span>
                    <br>
                    <a href="https://api.whatsapp.com/send/?phone=5553991321134&text="
                        class="link-offset-2 link-underline link-underline-opacity-0 text-white fs-5">Entre em
                        atendimento
                        <br> com a nossa equipe</a>
                </div>
            </div>

            <div class="wrapper-footer-items">
                <div class="col-md-4 pt-4">
                    <a href="{{ route('site') }}" class="mb-3 mb-md-0 text-decoration-none lh-1 text-white">&copy;
                        Trilha</a>
                    <span class="text-white"> - {{date('Y')}}.</span>
                </div>

                <div class="col-md-4">
                    <div class="social social-mobile">
                        <a href="https://open.spotify.com/show/1JUZki7m9KOEgqtlbRu5dl?si=5690ba22c273410a"
                            class="text-dark" target="_blank">
                            <i class="fa-brands fa-spotify mx-1 text-white text-opacity-75"></i>
                        </a>
                        <a href="https://www.youtube.com/@trilha.online" class="text-dark" target="_blank">
                            <i class="fa-brands fa-youtube mx-1 text-white text-opacity-75"></i>
                        </a>
                        <a href="https://www.facebook.com/trilhapelotas" class="text-dark" target="_blank">
                            <i class="fa-brands fa-facebook mx-1 text-white text-opacity-75"></i>
                        </a>
                        <a href="https://api.whatsapp.com/send/?phone=5553991321134&text=" class="text-dark"
                            target="_blank">
                            <i class="fa-brands fa-whatsapp mx-1 text-white text-opacity-75"></i>
                        </a>
                        <a href="https://www.instagram.com/trilha.online/" class="text-dark" target="_blank">
                            <i class="fa-brands fa-instagram mx-1 text-white text-opacity-75"></i>
                        </a>
                        <a href="mailto:contato@trilha.online" class="text-dark">
                            <i class="fa-solid fa-envelope mx-1 text-white text-opacity-75"></i>
                        </a>
                        <span class="text-white text-break fs-5 mobile-none">contato@trilha.online</span>
                    </div>
                    <span class="text-white text-break fs-5 mobile-only">contato@trilha.online</span>
                </div>
            </div>
        </footer>
    </div>
</div>

<style>
    .footer-sections {
        display: flex;
        gap: 40px;
        flex-wrap: wrap;
        justify-content: space-between;
    }

    /* .footer-text {

    } */

    .wrapper-footer-items {
            display: flex;
            flex-direction: row;
            justify-content: space-between;
            align-items: center;
            margin-top: 24px;
            padding-top: 24px;
    }

    .wrapper-footer-items .social-mobile {
        display: flex;
        flex-direction: row;
        justify-content: center;
        justify-content: space-between;
        align-items: center;
    }

    .mobile-only {
        display: none;
    }

    .mobile-none {
        display: flex;
    }

    @media (max-width: 590px) {
        .footer-sections {
            width: 100%;
            display: flex;
            flex-direction: column;
            justify-content: center;
        }

        .footer-text {
            width: max-content;
            display: flex;
            flex-direction: column;
            flex-wrap: wrap;
        }

        .wrapper-footer-items {
            display: flex;
            flex-direction: column;
            justify-content: center;
            justify-content: space-between;
            align-items: center;
            margin-top: 24px;
            padding-top: 24px;
        }
        .wrapper-footer-items .social-mobile {
            display: flex;
            justify-content: center;
            justify-content: space-between;
            align-items: center;
        }

        .mobile-none {
            display: none;
        }

        .mobile-only {
            display: flex;
        }
    }
</style>