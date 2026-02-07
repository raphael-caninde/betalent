<div class="container" id="advantages">
    <h1 class="title-property">Pague a entrada morando no imóvel</h1>

    <div class="d-flex flex-column container-card flex-md-row gap-3 justify-content-center">
        <div class="col-md-4 continer-card-info">
            <img src="{{ Vite::asset('resources/icons/sunrise-home.svg') }}" alt="casa">
            <p>Encontre o imóvel adequado ao seu poder de compra e interesse</p>
        </div>
        <div class="col-md-4 continer-card-info">
            <img src="{{ Vite::asset('resources/icons/sofa.svg') }}" alt="sofa">
            <p>Mude-se pagando os 20% de entrada em até 24 meses</p>
        </div>

        <div class="col-md-4 continer-card-info">
            <img src="{{ Vite::asset('resources/icons/book.svg') }}" alt="livro">
            <p>Finance o valor restante no 25º mês</p>
        </div>
    </div>

    <div class="d-flex justify-content-center align-items-center flex-column flex-md-row cta-simulation">
        <p>E aí, pronto pra começar?</p>
        <a href="https://trilha.online/simulador" class="btn btn-simulate-payment rounded-pill">Faça uma simulação</a>
    </div>
</div>

<style>
    #advantages .container-card {
        margin-bottom: 2.5rem;
    }

    #advantages .continer-card-info {
        display: flex;
        flex-direction: row;
        align-items: center;
        justify-content: flex-start;
        gap: 1.125rem;
        border: 1px solid #aeaeae;
        border-radius: 32px;
        padding: 1rem 2rem;
    }

    #advantages .continer-card-info img {
        width: 50px;
        height: 40px;
    }

    #advantages .continer-card-info p {
        font-size: 1rem;
        line-height:  22px;
        margin-bottom: 0;
        color: #474646;
        max-width: 215px;
    }

    #advantages .btn-simulate-payment {
        background-color: #4EA259;
        color: white;
        font-size: 1.3rem;
        font-size: 1rem;
        width: 100%;
        font-weight: 500;
        padding: .9375rem 1.25rem;

        @media (min-width: 768px) {
            width: fit-content;
        }

    }

    #advantages .cta-simulation {
        gap: 1.3rem;
    }

    #advantages .cta-simulation p {
        margin-bottom: 0;
        font-size: 1.25rem;
        color: #5D5D5D;
        font-weight: 500;

        @media (min-width: 768px) {
            p {
                font-size: 1.5rem;
            }

        }
    }

    @media (min-width: 768px) {
        #advantages .btn-simulate-payment {
            padding: .625rem 1.25rem;
            font-size: 1.25rem;
        }

        #advantages .continer-card-info {
            flex-direction: column;
            align-items: start;
            padding: 2rem;
            border-radius: 50px;
        }

        #advantages .continer-card-info img {
            width: 100px;
            height: 70px;
        }

        #advantages .continer-card-info p {
            font-size: 1.5rem;
            line-height: 35px;
            margin-bottom: 0;
            max-width: 100%;
        }
    }
</style>
