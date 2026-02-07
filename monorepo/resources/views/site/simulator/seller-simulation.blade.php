<x-site.template.output-simulator title="Trilha">
    <div>
        <div class="d-block mx-auto my-4">
            <img class="d-block mx-auto mb-4" src="{{ Vite::asset('resources/images/logo_white.png') }}" alt="logo branco" height="57">
        </div>

        <div class="container bg-white p-4 p-md-5 border rounded-3 content">
            <h2 class="fw-bold">
                TRILHA NEGÓCIOS IMOBILIARIOS LTDA
            </h2>

            <div class="container-fluid mt-4">
                <div class="row">
                    <div class=" col-6">
                        <h4 class="mb-0">
                            {{ strtoupper($simulation->client_name) }}
                        </h4>
                        <i>
                            {{ strtoupper($simulation->client_contact) }}
                        </i>
                    </div>
                    <div class="col-6 text-end">
                        <h4 class="mb-0">
                            {{ strtoupper($simulation->enterprise_description) }}
                        </h4>
                        <h5>
                            {{ strtoupper($simulation->property_description) }}
                        </h5>
                    </div>
                </div>
            </div>

            <hr>

            <div class="investment">
                <div class="section-title mb-0">
                    <p class="fw-bold fs-5">
                        INVESTIMENTO
                    </p>
                </div>

                <div class="container-fluid">
                    <div class="row row-cols-1 row-cols-md-3 g-4">
                        <div class="card border-0">
                            <div class="card-body">
                                <h5 class="card-title fw-light">Valor do Imóvel:</h5>
                                <p class="card-text fw-bold fs-5">R$ {{ $data['property_value'] }}</p>
                            </div>
                        </div>
                        <div class="card border-0">
                            <div class="card-body">
                                <h5 class="card-title fw-light">Valor do negócio:</h5>
                                <p class="card-text fw-bold fs-5">R$ {{ $data['property_value_projected'] }}</p>
                            </div>
                        </div>
                        <div class="card border-0">
                            <div class="card-body">
                                <h5 class="card-title fw-light">Valorização:</h5>
                                <p class="card-text fw-bold fs-5">0,42% / mês</p>
                            </div>
                        </div>
                        <div class="card border-0">
                            <div class="card-body">
                                <h5 class="card-title fw-light">Valor recebido no financiamento (previsão)</h5>
                                <p class="card-text fw-bold fs-5">R$ {{ $data['prevision_financial_value'] }}</p>
                            </div>
                        </div>
                        <div class="card border-0">
                            <div class="card-body">
                                <h5 class="card-title fw-light">Total recebido durante a Trilha:</h5>
                                <p class="card-text fw-bold fs-5">R$ {{ $data['totalValueToReceipt'] }}</p>
                            </div>
                        </div>
                        <div class="card border-0">
                            <div class="card-body">
                                <h5 class="card-title fw-light">Total a ser recebido <br>(Trilha + Financiamento):</h5>
                                <p class="card-text fw-bold fs-5">R$ {{ $data['totalToReceipt'] }}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <hr>

            <table class="table table-striped">
                <thead>
                    <tr class="text-center">
                        <th scope="col">#</th>
                        <th scope="col">Valor Mensal</th>
                        <th scope="col">Mês</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($installmentsTable as $row)
                        <tr class="text-center">
                            <td>{{ $row['key'] }}</td>
                            <td>R$ {{ $row['monthly_value'] }}</td>
                            <td>{{ $row['payment_date'] }}</td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        </div>
    </div>

    <style>
        .section-title {
            background-color: #664ea7;
            color: white;
            padding-left: 20px;
        }

        .content {
            color: #664EA7;
        }
    </style>
</x-site.template.output-simulator>

