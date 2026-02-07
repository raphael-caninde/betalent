<div class="container" id="simulador">
    <div class="row">
        <div class="col-12 my-5 pt-5">
            <h1>Informações para o comprador</h1>

            <div class="row gx-5">
                <div class="col-md-6">
                    <div class="input-read-form mt-5 ml-5">
                        <div class="mb-3">
                            <label for="property_value" class="form-label fs-5">Tempo de Trilha</label>
                            <input type="text" disabled value="{{ $data['installments'] }} meses"
                                class="form-control fs-5 fw-bold" aria-describedby="Tempo de trilha">
                        </div>
                    </div>
                    <div class="input-read-form mt-5 ml-5">
                        <div class="mb-3">
                            <label for="property_value" class="form-label fs-5">Valor atual do imóvel</label>
                            <input type="text" disabled value="R$ {{ $data['property_value'] }}"
                                class="form-control fs-5 fw-bold" aria-describedby="Valor atual do imóvel">
                        </div>
                    </div>
                    <div class="input-read-form mt-5 ml-5">
                        <div class="mb-3">
                            <label for="property_value" class="form-label fs-5">Valor de venda</label>
                            <input type="text" disabled value="R$ {{ $data['propertyValueProjected'] }}"
                                class="form-control fs-5 fw-bold" aria-describedby="Valor de venda">
                        </div>
                    </div>
                    <div class="input-read-form mt-5 ml-5">
                        <div class="mb-3">
                            <label for="property_value" class="form-label fs-5">Valor de entrada a ser pago na
                                Trilha</label>
                            <input type="text" disabled value="R$ {{ $data['valueToBePayedOnTrail'] }}"
                                class="form-control fs-5 fw-bold"
                                aria-describedby="Valor de entrada a ser pago na Trilha">
                        </div>
                    </div>
                    <div class="input-read-form mt-5 ml-5">
                        <div class="mb-3">
                            <label for="property_value" class="form-label fs-5">Número de reforços</label>
                            <input type="text" disabled value="{{ $data['balloons'] }}"
                                class="form-control fs-5 fw-bold" aria-describedby="Número de reforços">
                        </div>
                    </div>
                    <div class="input-read-form mt-5 ml-5">
                        <div class="mb-3">
                            <label for="property_value" class="form-label fs-5">Valor de cada reforço</label>
                            <input type="text" disabled value="R$ {{ $data['balloonsIndividualValue'] }}"
                                class="form-control fs-5 fw-bold" aria-describedby="Valor de cada reforço">
                        </div>
                    </div>
                    <div class="input-read-form mt-5 ml-5">
                        <div class="mb-3">
                            <label for="property_value" class="form-label fs-5">Total pago nos reforços</label>
                            <input type="text" disabled value="R$ {{ $data['totalBalloons'] }}"
                                class="form-control fs-5 fw-bold" aria-describedby="Total pago nos reforços">
                        </div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="input-read-form mt-5 ml-5">
                        <div class="mb-3">
                            <label for="property_value" class="form-label fs-5">Valorização a.m</label>
                            <input type="text" disabled value="0,42%" class="form-control fs-5 fw-bold"
                                aria-describedby="Valorização a.m">
                        </div>
                    </div>
                    <div class="input-read-form mt-5 ml-5">
                        <div class="mb-3">
                            <label for="property_value" class="form-label fs-5">Total a ser dividido em parcelas</label>
                            <input type="text" disabled value="R$ {{ $data['totalInInstallments'] }}"
                                class="form-control fs-5 fw-bold" aria-describedby="Total a ser dividido em parcelas">
                        </div>
                    </div>
                    <div class="input-read-form mt-5 ml-5">
                        <div class="mb-3">
                            <label for="property_value" class="form-label fs-5">Valor de cada parcela</label>
                            <input type="text" disabled value="R$ {{ $data['installmentValue'] }}"
                                class="form-control fs-5 fw-bold" aria-describedby="Valor de cada parcela">
                        </div>
                    </div>
                    <div class="input-read-form mt-5 ml-5">
                        <div class="mb-3">
                            <label for="property_value" class="form-label fs-5">Total pago na Trilha</label>
                            <input type="text" disabled value="R$ {{ $data['totalPayedOnTrail'] }}"
                                class="form-control fs-5 fw-bold" aria-describedby="Total pago na Trilha">
                        </div>
                    </div>
                    <div class="input-read-form mt-5 ml-5">
                        <div class="mb-3">
                            <label for="property_value" class="form-label fs-5">Valor estimado a ser financiado no banco
                                (80%)</label>
                            <input type="text" disabled value="R$ {{ $data['valueToFinance'] }}"
                                class="form-control fs-5 fw-bold"
                                aria-describedby="Valor estimado a ser financiado no banco (80%)">
                        </div>
                    </div>
                </div>
            </div>

            <div class="text-center my-5 pt-5">
                <a href="{{ $data['linkToSimulate'] }}" class="btn btn-dark-blue rounded-5 px-4 py-2">Voltar ao
                    simulador</a>
                <button wire:click="generatePropose" class="btn btn-danger rounded-5 px-4 py-2">Gerar proposta</button>
            </div>
        </div>
    </div>

    <style>
        @media only screen and (max-width: 768px) {
            .btn {
                width: 100%;
                margin-bottom: 10px;
            }
        }
    </style>
</div>