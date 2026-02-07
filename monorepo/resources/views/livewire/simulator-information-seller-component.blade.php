<div class="container" id="simulador">
    <div class="row">
        <div class="col-12 my-5 pt-5">
            <h1>Informações para o vendedor</h1>

            <div class="row gx-5">
                <div class="col-md-6">
                    <div class="input-read-form mt-5 ml-5">
                        <div class="mb-3">
                            <label for="property_value" class="form-label fs-5">Tempo de Trilha</label>
                            <input type="text" disabled value="{{ $data['installments'] }} meses" class="form-control fs-5 fw-bold" aria-describedby="Tempo de trilha">
                        </div>
                    </div>
                    <div class="input-read-form mt-5 ml-5">
                        <div class="mb-3">
                            <label for="property_value" class="form-label fs-5">Valor atual do imóvel</label>
                            <input type="text" disabled value="R$ {{ $data['property_value'] }}" class="form-control fs-5 fw-bold" aria-describedby="Valor atual do imóvel">
                        </div>
                    </div>
                    <div class="input-read-form mt-5 ml-5">
                        <div class="mb-3">
                            <label for="property_value" class="form-label fs-5">Valor de venda</label>
                            <input type="text" disabled value="R$ {{ $data['propertyValueProjected'] }}" class="form-control fs-5 fw-bold" aria-describedby="Valor de venda">
                        </div>
                    </div>
                    <div class="input-read-form mt-5 ml-5">
                        <div class="mb-3">
                            <label for="property_value" class="form-label fs-5">Valor total recebido pelo proprietário na Trilha</label>
                            <input type="text" disabled value="R$ {{ $data['totalSellerReceiptOnTrail'] }}" class="form-control fs-5 fw-bold" aria-describedby="Valor total recebido pelo proprietário na Trilha">
                        </div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="input-read-form mt-5 ml-5">
                        <div class="mb-3">
                            <label for="property_value" class="form-label fs-5">Valorização a.m</label>
                            <input type="text" disabled value="0,42%" class="form-control fs-5 fw-bold" aria-describedby="Valorização a.m">
                        </div>
                    </div>
                    <div class="input-read-form mt-5 ml-5">
                        <div class="mb-3">
                            <label for="property_value" class="form-label fs-5">Valor recebido pelo proprietário no financiamento</label>
                            <input type="text" disabled value="R$ {{ $data['valueToFinance'] }}" class="form-control fs-5 fw-bold" aria-describedby="Valor recebido pelo proprietário no financiamento">
                        </div>
                    </div>
                    <div class="input-read-form mt-5 ml-5">
                        <div class="mb-3">
                            <label for="property_value" class="form-label fs-5">Valor total recebido pelo proprietário (Trilha + financiamento)</label>
                            <input type="text" disabled value="R$ {{ $data['totalReceiptBySeller'] }}" class="form-control fs-5 fw-bold" aria-describedby="Valor total recebido pelo proprietário (Trilha + financiamento)">
                        </div>
                    </div>
                </div>
            </div>

            <div class="text-center my-5 pt-5">
                <a href="{{ $data['linkToSimulate'] }}" class="btn btn-dark-blue rounded-5 px-4 py-2">Voltar ao simulador</a>
                <button wire:click="generatePropose" class="btn btn-danger rounded-5 px-4 py-2">Gerar proposta</button>
            </div>

        </div>
    </div>
</div>
