<div>
    <div class="container" id="simulador">
        <div class="row">
            <div class="col-12 my-5 pt-5">
                <h1>Proposta de Trilha</h1>

                <div class="information">
                    @if($data['enterprise_description'])
                        <p class="mb-0 fs-5 fw-bold"><i class="bi bi-flag-fill"></i> {{ $data['enterprise_description'] }}
                    </p>@endif
                    @if($data['client_name'])
                    <p class="mb-0 fs-5 fw-bold"><i class="bi bi-person-fill"></i> {{ $data['client_name'] }}</p>@endif
                    @if($data['client_contact'])
                        <p class="mb-0 fs-5 fw-bold"><i class="bi bi-telephone-fill"></i> {{ $data['client_contact'] }}</p>
                    @endif
                </div>
                <div class="row gx-5">
                    <div class="col-md-4 input-read-form mt-5 ml-5">
                        <div class="mb-3">
                            <label for="property_value" class="form-label fs-5">Tempo de Trilha</label>
                            <input type="text" disabled value="{{ $data['installments'] }} meses"
                                class="form-control fs-5 fw-bold" aria-describedby="Tempo de trilha">
                        </div>
                    </div>
                    <div class="col-md-4 input-read-form mt-5 ml-5">
                        <div class="mb-3">
                            <label for="property_value" class="form-label fs-5">Valor de entrada a ser pago na
                                Trilha</label>
                            <input type="text" disabled value="R$ {{ $data['valueToBePayedOnTrail'] }}"
                                class="form-control fs-5 fw-bold"
                                aria-describedby="Valor de entrada a ser pago na Trilha">
                        </div>
                    </div>
                    <div class="col-md-4 input-read-form mt-5 ml-5">
                        <div class="mb-3">
                            <label for="property_value" class="form-label fs-5">Valor de cada reforço</label>
                            <input type="text" disabled value="R$ {{ $data['balloonsIndividualValue'] }}"
                                class="form-control fs-5 fw-bold" aria-describedby="Valor dos reforços">
                        </div>
                    </div>

                    <div class="col-md-4 input-read-form mt-5 ml-5">
                        <div class="mb-3">
                            <label for="property_value" class="form-label fs-5">Valorização a.m</label>
                            <input type="text" disabled value="0,42%" class="form-control fs-5 fw-bold"
                                aria-describedby="Valorização a.m">
                        </div>
                    </div>
                    <div class="col-md-4 input-read-form mt-5 ml-5">
                        <div class="mb-3">
                            <label for="property_value" class="form-label fs-5">Total pago na Trilha</label>
                            <input type="text" disabled value="R$ {{ $data['totalPayedOnTrail'] }}"
                                class="form-control fs-5 fw-bold" aria-describedby="Total pago na Trilha">
                        </div>
                    </div>
                    <div class="col-md-4 input-read-form mt-5 ml-5">
                        <div class="mb-3">
                            <label for="property_value" class="form-label fs-5">Número de reforços</label>
                            <input type="text" disabled value="{{ $data['balloons'] }}"
                                class="form-control fs-5 fw-bold" aria-describedby="Número de reforços">
                        </div>
                    </div>
                    <div class="col-md-4 input-read-form mt-5 ml-5">
                        <div class="mb-3">
                            <label for="property_value" class="form-label fs-5">Valor estimado a ser
                                financiado(80%)</label>
                            <input type="text" disabled value="R$ {{ $data['valueToFinance'] }}"
                                class="form-control fs-5 fw-bold"
                                aria-describedby="Valor estimado a ser financiado no banco (80%)">
                        </div>
                    </div>
                    <div class="col-md-4 input-read-form mt-5 ml-5">
                        <div class="mb-3">
                            <label for="property_value" class="form-label fs-5">Valor atual do imóvel</label>
                            <input type="text" disabled value="R$ {{ $data['property_value'] }}"
                                class="form-control fs-5 fw-bold" aria-describedby="Valor atual do imóvel">
                        </div>
                    </div>
                    <div class="col-md-4 input-read-form mt-5 ml-5">
                        <div class="mb-3">
                            <label for="property_value" class="form-label fs-5">Total pago nos reforços</label>
                            <input type="text" disabled value="R$ {{ $data['totalBalloons'] }}"
                                class="form-control fs-5 fw-bold" aria-describedby="Total pago nos reforços">
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="row">
            <h4>
                Veja os seus meses de Trilha:
            </h4>
        </div>
        <div class="corner text-white fs-6 float-end py-md-4 px-5">
            Valor de cada parcela mensal
            <br>
            <span class="fs-3 fw-bold">
                R$ {{ $data['installment_value'] }}
            </span>
        </div>
    </div>
    <div class="container-md-fluid my-5 py-md-5 py-0" id="table">
        <div class="container my-5 py-5">
            <table class="table table-striped mb-5">
                <thead>
                    <tr class="text-center">
                        <th scope="col">N° da Parcela</th>
                        <th scope="col">Mês da Trilha</th>
                        <th scope="col">Reforços</th>
                        <th scope="col">Valor da Parcela</th>
                        <th scope="col">Valor do Mês</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach ($installmentTable as $row)
                        <tr class="text-center">
                            <td>{{ $row['key'] }}</td>
                            <td>{{ $row['payment_date'] }}</td>
                            <td>R$ {{ $row['balloon_value'] }}</td>
                            <td>R$ {{ $row['value'] }}</td>
                            <td>R$ {{ $row['monthly_value'] }}</td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
            <div class="row">
                <div class="col-md-6 col-12">
                    <i>
                        As informações acima fazem parte de uma simulação e podem <br>
                        pode ser alteradas conforme a sua necessidade.
                    </i>
                </div>
                <div class="col-md-6">
                    <div class="float-end">
                        <a href="{{ $data['linkToSimulate'] }}" class="btn btn-danger rounded-5 px-4 py-2"><i
                                class="bi bi-arrow-left-circle-fill"></i> Voltar ao simulador</a>
                        <a href="https://api.whatsapp.com/send/?phone=5553991321134&text={{ $data['externalMessage'] }}"
                            target="_blank" class="btn btn-success rounded-5 px-4 py-2">Quero ser <b>atendido</b> <i
                                class="bi bi-whatsapp"></i></a>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <style>
        body {
            overflow-x: hidden;
        }

        .corner {
            background-color: var(--bs-danger);
            border-radius: 50px;
            width: 560px;
            position: absolute;
            right: 0;
            transform: translateX(10%);
        }

        @media only screen and (max-width: 768px) {
            .corner {
                position: relative;
                transform: none;
                width: 100%;
            }

            #table {
                font-size: 12px;
            }

            .btn {
                width: 100%;
                margin-top: 10px;
            }
        }

        #table {
            background-color: #F2F2F2;
        }

        #table .table>:not(caption)>*>* {
            border-bottom-width: 0 !important;
        }

        #table td:first-child,
        #table th:first-child {
            border-radius: 20px 0 0 20px;
        }

        #table td:last-child,
        #table th:last-child {
            border-radius: 0 20px 20px 0;
        }
    </style>
</div>