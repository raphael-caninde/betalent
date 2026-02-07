<x-site.template.lp title="Trilha - Agenciamento">
    <style>
        .content {
            font-family: Tahoma, Verdana, Segoe, sans-serif;
        }

        .text-danger {
            color: #e26872 !important;
        }

        .btn-danger {
            background-color: #e26872 !important;
        }

        .s1-l {
            padding-left: 6rem;
            margin-top: 40px
        }

        .s1-l p.item::before {
            font-family: 'bootstrap-icons', serif;
            content: '\F133';
            color: #e26872;
            margin-left: -40px;
            margin-right: 12px; /* Espaço maior entre o ícone e o texto */
            vertical-align: -4px;
        }

        p {
            font-size: 28px;
            line-height: 1.1;
        }

        .s1-r .form {
            background-color: #ffffff;
            color: #26305a;
            border-radius: 30px;
            padding-top: 40px;
            padding-bottom: 40px;

        }

        .s1-r .form label {
            margin-bottom: 0;
            font-size: 22px;
        }

        .s2 {
            background-color: #ffffff;
            color: #26305a;
            font-family: 'Montserrat', sans-serif;
            font-weight: 600;
        }

        .s2 p.item {
            position: relative;
            padding-left: 30px;
        }

        .s2 p.item::before {
            font-family: 'bootstrap-icons', serif;
            content: '\F4EC';
            color: #26305a;
            position: absolute;
            left: 0;
            top: 50%;
            transform: translateY(-50%);
            font-size: 25px;
        }

        .s3 {
            background-color: #e26872;
            color: #ffffff;
            font-family: 'Montserrat', sans-serif;
            font-weight: 600;
        }

        .s3 .row {
            padding-top: 100px !important;
            padding-bottom: 120px !important;
        }

        .text-darkblue {
            color: #26305a;
        }

        .arrow {
            width: 5rem;
            height: 3rem;
            margin-top: 45px;
        }

        .s4 .title {
            margin-left: 10rem;
            font-family: 'Montserrat', sans-serif;
            font-weight: 400;
        }

        .s4-l p, .s4-r p {
            font-size: 24px;
        }

        .s4-l p.item-1, .s4-r p.item-2 {
            position: relative;
            padding-left: 30px;
        }

        .s4-l p.item-1::before {
            font-family: 'bootstrap-icons', serif;
            content: '1';
            color: #6fbd83;
            position: absolute;
            left: -25px;
            top: 32%;
            transform: translateY(-50%);
            font-size: 70px;
            font-weight: bold;
        }

        .s4-r p.item-2::before {
            font-family: 'bootstrap-icons', serif;
            content: '2';
            color: #6fbd83;
            position: absolute;
            left: -25px;
            top: 32%;
            transform: translateY(-50%);
            font-size: 70px;
            font-weight: bold;
        }

        .s4-l {
            margin-left: 110px;
            margin-right: 50px;
        }

        .s5 {
            background-color: #ffffff;
            color: #26305a;
            font-family: 'Montserrat', sans-serif;
            font-weight: 600;
        }

        .s5 .title {
            width: 500px;
            margin-right: 100px;
        }

        .trilha-pc {
            width: 850px;
            height: 425px;
            margin-top: 30px;
        }

        .s6 {
            background-color: #54468d;
            color: #ffffff;
            font-family: 'Montserrat', sans-serif;
            font-weight: 600;
            text-align: center;
            padding-bottom: 50px;
        }

        .s6 .title {
            width: 500px;
            color: #26305a;
        }

        .s6 .col-md-3 {
            background-color: #ffffff;
            color: #26305a;
            text-align: center;
        }

        .s6 col p {
            color: #000000 !important;
        }

        .s6 img {
            width: 130px;
        }

        .s7 {
            background-color: #ffffff;
            color: #26305a;
        }

        .s7 img {
            max-width: 150px;
        }

        .s7 .title {
            width: 320px;
        }

        @media (max-width: 576px) {
            .s1 .s1-l {
                padding-left: 4rem;
                margin-top: 0;
            }

            .s1 .s1-r {
                margin-top: 20px;
                padding-left: 10px;
                padding-right: 0;
            }

            .s2 .row {
                width: 100%;
                margin: 30px 0 0 0 !important;
                padding: 33px 0 0 0 !important;
            }

            .s2 .item {
                padding: 0 0 0 40px !important;
                margin-left: 0 !important;
                margin-right: 0 !important;
            }

            .s3 .row {
                padding: 0 !important;
                margin: 0 !important;
            }

            .s3 .s3-l {
                max-width: 100% !important;
                display: contents;
            }

            .s3 .s3-r {
                padding-left: 0;
            }

            .s4 .row {
                width: 100%;
                padding: 0 !important;
                margin: 0 !important;
                margin-bottom: 30px !important;
            }

            .s4 .title {
                margin-left: 0 !important;
            }

            .s4 .s4-l {
                margin-left: 0;
                margin-right: 0;
            }

            .s5 .row {
                width: 100%;
                margin: 0 !important;
                padding: 0 !important;
            }

            .s5 .title {
                margin-right: 0 !important;
            }

            .trilha-pc {
                height: 175px !important;
            }
        }
    </style>

    <div class="container content s1">
        <div class="row justify-content-center">
            <div class="col s1-l">
                <h1 class="fw-bold">
                    Está com <span class="text-danger">dificuldade</span> em vender seu imóvel?
                </h1>

                <p>Com a Trilha, você só tem vantagens!</p>

                <div class="mt-5">
                    <p class="item"><span class="text-danger">Imóvel valorizado:</span> Maximização do valor de venda.</p>
                    <p class="item"><span class="text-danger">Venda rápida:</span> Negócios mais ágeis que o formato tradicional.</p>
                    <p class="item"><span class="text-danger">Segurança:</span> Seguro incêndio, FCI e compradores qualificados.</p>
                    <p class="item"><span class="text-danger">Operação simples:</span> Pagamento e relatório todo dia 15.</p>
                </div>

                <div class="mt-4">
                    <i class="fs-4">Preencha o formulário e comece hoje mesmo a venda do seu apê!</i>
                </div>
            </div>
            <div class="col s1-r">
                <div class="form">
                    <h1 class="fs-2 text-center">
                        <span class="fw-bold d-block fs-1 fw-lighter">Preencha o formulário</span>
                        e aguarde nosso contato!
                    </h1>

                    @livewire('property-agency')
                </div>
            </div>
        </div>
    </div>

    <div class="container-fluid content s2">
        <div class="container">
            <div class="row justify-content-center mx-5 mt-5 p-5">
                <h1 class="fw-bold fs-3">
                    Veja se você se <span class="text-danger">identifica</span><br> com algum destes casos:
                </h1>

                <div class="col s2-l">
                    <div class="mt-5">
                        <p class="item fs-5 py-4 px-5 mx-4">
                            Você comprou um <span class="text-danger">apartamento na planta para investir</span> e não consegue revender.
                        </p>
                        <p class="item fs-5 py-4 px-5 mx-4">
                            Você comprou um <span class="text-danger">apartamento na planta para morar</span> e, quando recebeu o apartamento, ele não atende mais suas necessidades.
                        </p>
                        <p class="item fs-5 py-4 px-5 mx-4">
                            Você comprou um <span class="text-danger">apartamento para rentabilizar com Airbnb</span> mas viu que não era tão fácil como parecia.
                        </p>
                    </div>
                </div>
                <div class="col s2-r">
                    <div class="mt-5">
                        <p class="item fs-5 py-4 px-5 mx-4">
                            Você <span class="text-danger">herdou um apartamento</span> e não consegue vender.
                        </p>
                        <p class="item fs-5 py-4 px-5 mx-4">
                            Você <span class="text-danger">quer melhorar seu padrão de moradia</span> e não consegue vender seu apartamento atual.
                        </p>
                        <p class="item fs-5 py-4 px-5 mx-4">
                            Você fez as contas e viu que <span class="text-danger">disponibilizar o imóvel para locação não vale a pena.</span>
                        </p>
                    </div>
                </div>

            </div>
        </div>
    </div>

    <div class="container-fluid content s3">
        <div class="container">
            <div class="row justify-content-center mx-5 p-5">
                <div class="col s3-l">
                    <div class="mt-5">
                        <p>
                            <span class="text-darkblue">Seja qual for seu problema</span>, a Trilha resolve da única maneira possível:
                        </p>
                    </div>
                </div>
                <img class="arrow d-none d-md-block" src="{{ Vite::asset('resources/images/lp-agency/curving-arrow.png') }}" alt="Seta curvada">
                <div class="col s3-r">
                    <div class="mt-5">
                        <p>
                            Respeitando o poder de compra do novo comprador!
                        </p>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <div class="container-fluid content s4">
        <div class="container">
            <div class="row justify-content-center mx-5 p-5">
                <div class="title my-5">
                    <h3 class="fw-bold">
                        Dizem que um negócio deve ser bom para todos, certo?
                    </h3>
                    <p>
                        Veja como funciona a Trilha!
                    </p>
                </div>

                <div class="col s4-l fs-2">
                    <p class="item-1">
                        O comprador paga 20% do valor do imóvel em até 24 meses. <span class="fw-bold">Durante esse período, seu imóvel valoriza.</span>
                    </p>
                </div>
                <div class="col s4-r fs-2">
                    <p class="item-2">
                        No 25º mês, ele quita os 80% restantes do valor do imóvel, seja com recursos próprios ou financiamento.
                    </p>
                </div>
            </div>
        </div>
    </div>

    <div class="container-fluid content s5">
        <div class="container">
            <div class="row justify-content-center mx-5 p-5">
                <div class="title mt-5">
                    <h3 class="">
                        Com a Trilha, você vende seu imóvel <span class="fw-bold">rápido e sem burocracia</span>
                    </h3>
                </div>
                <img class="trilha-pc mb-5" src="{{ Vite::asset('resources/images/lp-agency/trilha-pc.png') }}" alt="PC com informações - Você não tira um centavo do bolso e nós resolvemos a operação">
            </div>
        </div>
    </div>

    <div class="container-fluid content s6">
        <div class="container text-center">
            <div class="row justify-content-center">
                <div class="title mt-5 pt-5 pb-5">
                    <h3 class="text-white">
                        Conheça os <span class="fw-bold">depoimentos de quem já vendeu</span> com a gente
                    </h3>
                </div>
            </div>
            <div class="row justify-content-center mb-3">
                <div class="col-12 col-md-3 rounded-5 py-3 my-2">
                    <div>
                        <img src="{{ Vite::asset('resources/images/lp-agency/centuriao-g.png') }}" alt="Bruno Centurião">
                    </div>
                    <h3 class="name">
                        Bruno Centurião
                    </h3>
                    <p class="text-black fs-5 fw-light">
                        "Depois de reformar meu imóvel, já tinha recebido algumas propostas, mas nada <span class="fw-bold">conveniente. Com a Trilha,</span> a negociação foi tranquila e <span class="fw-bold">garanti um ótimo negócio,</span> com um comprador qualificado."
                    </p>
                </div>
                <div class="col-12 col-md-3 rounded-5 py-3 my-2 mx-3">
                    <img src="{{ Vite::asset('resources/images/lp-agency/joao-g.png') }}" alt="João Otávio Schild">
                    <h3 class="name">
                        João Otávio Schild
                    </h3>
                    <p class="text-black fs-5 fw-light">
                        "Com a Trilha <span class="fw-bold">consegui vender</span> meu imóvel por um valor muito satisfatório, além de <span class="fw-bold">zerar os meus custos com condomínio e IPTU.</span> Estou muito satisfeito com o resultado até aqui."
                    </p>
                </div>
                <div class="col-12 col-md-3 rounded-5 py-3 my-2">
                    <img src="{{ Vite::asset('resources/images/lp-agency/stefano-g.png') }}" alt="Stéfano Faustini">
                    <h3 class="name">
                        Stéfano Faustini
                    </h3>
                    <p class="text-black fs-5 fw-light">
                        "Vender meu imóvel com a Trilha foi uma experiência muito tranquila. <span class="fw-bold">Eles cuidaram de tudo,</span> desde a divulgação até a negociação com o comprador. <span class="fw-bold">Foi rápido e sem stress.</span>"
                    </p>
                </div>
            </div>

            <div class="row justify-content-center ">
                <div class="col-12 col-md-3 rounded-5 py-3 my-2 mx-2">
                    <div>
                        <img src="{{ Vite::asset('resources/images/lp-agency/lucas-g.png') }}" alt="Lucas Cardoso">
                    </div>
                    <h3 class="name">
                        Lucas Cardoso
                    </h3>
                    <p class="text-black fs-5 fw-light">
                        "<span class="fw-bold">Vender meu imóvel</span> com a Trilha foi muito rápido. Estava há vários meses, desde a entrega das chaves, pagando <span class="fw-bold">condomínio e IPTU</span>. Quando disponibilizei meu imóvel, conseguiram encontrar um comprador rapidamente, sem que eu precisasse me preocupar com nada. O processo foi muito ágil e garantiu um <span class="fw-bold">ótimo negócio pra mim.</span>"
                    </p>
                </div>
                <div class="col-12 col-md-3 rounded-5 py-3 my-2 mx-2">
                    <img src="{{ Vite::asset('resources/images/lp-agency/guilherme-g.png') }}" alt="Guilherme milman">
                    <h3 class="name">
                        Guilherme Milman
                    </h3>
                    <p class="text-black fs-5 fw-light">
                        "O imóvel tinha se tornado um problema para mim porque a <span class="fw-bold">ideia inicial</span> era morar. <span class="fw-bold">Os planos mudaram</span> e eu estava pagando condomínio e IPTU, além da parcela do financiamento. <span class="fw-bold">A Trilha resolveu esses problemas de forma muito tranquila e satisfatória pra mim.</span>"

                    </p>
                </div>
            </div>

        </div>
    </div>

    <div class="container-fluid content s7">
        <div class="container text-center">
            <div class="row justify-content-center">
                <div class="title mt-5 pt-5 pb-5">
                    <h2 class="title">
                        Conheça os <span class="fw-bold"> parceiros da Trilha</span>
                    </h2>
                </div>
            </div>
            <div class="row justify-content-center mb-3 mx-md-5">
                <div class="col-6 col-md-3 rounded-5 py-3">
                    <div>
                        <img src="{{ Vite::asset('resources/images/lp-agency/partners/norte.png') }}" alt="">
                    </div>
                </div>
                <div class="col-6 col-md-3 rounded-5 py-3">
                    <div>
                        <img src="{{ Vite::asset('resources/images/lp-agency/partners/exclusive-sul.png') }}" alt="">
                    </div>
                </div>
                <div class="col-6 col-md-3 rounded-5 py-3">
                    <div>
                        <img src="{{ Vite::asset('resources/images/lp-agency/partners/casarao.png') }}" alt="">
                    </div>
                </div>
                <div class="col-6 col-md-3 rounded-5 py-3">
                    <div>
                        <img src="{{ Vite::asset('resources/images/lp-agency/partners/fuhro.png') }}" alt="">
                    </div>
                </div>
                <div class="col-6 col-md-3 rounded-5 py-3">
                    <div>
                        <img src="{{ Vite::asset('resources/images/lp-agency/partners/enfoque.png') }}" alt="">
                    </div>
                </div>
                <div class="col-6 col-md-3 rounded-5 py-3">
                    <div>
                        <img src="{{ Vite::asset('resources/images/lp-agency/partners/une.png') }}" alt="">
                    </div>
                </div>
                <div class="col-6 col-md-3 rounded-5 py-3">
                    <div>
                        <img src="{{ Vite::asset('resources/images/lp-agency/partners/breno-becker.png') }}" alt="">
                    </div>
                </div>
                <div class="col-6 col-md-3 rounded-5 py-3">
                    <div>
                        <img src="{{ Vite::asset('resources/images/lp-agency/partners/krolow.png') }}" alt="">
                    </div>
                </div>
                <div class="col-6 col-md-3 rounded-5 py-3">
                    <div>
                        <img src="{{ Vite::asset('resources/images/lp-agency/partners/bmk.png') }}" alt="">
                    </div>
                </div>
                <div class="col-6 col-md-3 rounded-5 py-3">
                    <div>
                        <img src="{{ Vite::asset('resources/images/lp-agency/partners/feg.png') }}" alt="">
                    </div>
                </div>
                <div class="col-6 col-md-3 rounded-5 py-3">
                    <div>
                        <img src="{{ Vite::asset('resources/images/lp-agency/partners/viniciusgarcia.png') }}" alt="">
                    </div>
                </div>
                <div class="col-6 col-md-3 rounded-5 py-3">
                    <div>
                        <img src="{{ Vite::asset('resources/images/lp-agency/partners/metah.png') }}" alt="">
                    </div>
                </div>
                <div class="col-6 col-md-3 rounded-5 py-3">
                    <div>
                        <img src="{{ Vite::asset('resources/images/lp-agency/partners/cim.png') }}" alt="">
                    </div>
                </div>
                <div class="col-6 col-md-3 rounded-5 py-3">
                    <div>
                        <img src="{{ Vite::asset('resources/images/lp-agency/partners/holli.png') }}" alt="">
                    </div>
                </div>
                <div class="col-6 col-md-3 rounded-5 py-3">
                    <div>
                        <img src="{{ Vite::asset('resources/images/lp-agency/partners/liberte.png') }}" alt="">
                    </div>
                </div>
                <div class="col-6 col-md-3 rounded-5 py-3">
                    <div>
                        <img src="{{ Vite::asset('resources/images/lp-agency/partners/ana-paula.png') }}" alt="">
                    </div>
                </div>
                <div class="col-6 col-md-3 rounded-5 py-3">
                    <div>
                        <img src="{{ Vite::asset('resources/images/lp-agency/partners/sabrina.png') }}" alt="">
                    </div>
                </div>
                <div class="col-6 col-md-3 rounded-5 py-3">
                    <div>
                        <img src="{{ Vite::asset('resources/images/lp-agency/partners/renata.png') }}" alt="">
                    </div>
                </div>
                <div class="col-6 col-md-3 rounded-5 py-3">
                    <div>
                        <img src="{{ Vite::asset('resources/images/lp-agency/partners/bruna-rosa.png') }}" alt="">
                    </div>
                </div>
                <div class="col-6 col-md-3 rounded-5 py-3">
                    <div>
                        <img src="{{ Vite::asset('resources/images/lp-agency/partners/mg.png') }}" alt="">
                    </div>
                </div>
                <div class="col-6 col-md-3 rounded-5 py-3">
                    <div>
                        <img src="{{ Vite::asset('resources/images/lp-agency/partners/sas.png') }}" alt="">
                    </div>
                </div>
                <div class="col-6 col-md-3 rounded-5 py-3">
                    <div>
                        <img src="{{ Vite::asset('resources/images/lp-agency/partners/allure.png') }}" alt="">
                    </div>
                </div>
            </div>

        </div>
    </div>


</x-site.template.lp>
