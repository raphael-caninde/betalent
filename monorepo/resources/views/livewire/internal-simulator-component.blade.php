<div class="container" id="simulador">
    <div class="row">
        <div class="col-md-6 my-5 pt-5">
            <h1>Simule a Trilha</h1>

            <div class="input-form mt-5">
                <div class="mb-3">
                    <label for="property_value" class="form-label fs-5">Valor atual do imóvel</label>
                    <div class="input-group">
                        <span class="input-group-text">R$</span>
                        <input type="text" class="form-control prefix property-simulator-1" wire:model="property_value"
                            aria-describedby="Valor do imóvel">
                    </div>
                    @error('property_value') <span class="error">{{ $message }}</span> @enderror
                </div>
                <div class="mb-3">
                    <label for="installments" class="form-label fs-5">Tempo de trilha:</label>
                    <select type="text" class="form-select" wire:model="installments"
                        aria-describedby="Tempo de trilha">
                        <option value="6">6 meses</option>
                        <option value="12">12 meses</option>
                        <option value="18">18 meses</option>
                        <option value="24" selected>24 meses</option>
                    </select>
                    @error('installments') <span class="error">{{ $message }}</span> @enderror
                </div>
                <div class="mb-3">
                    <label for="balloons" class="form-label fs-5">Quantidade de reforços:</label>
                    <select type="text" class="form-select" wire:model="balloons"
                        aria-describedby="Quantidade de reforços">
                        @for($i = 0; $i <= 8; $i++)
                                                @php
                                                    if ($i === 0)
                                                        $label = '';
                                                    if ($i === 1)
                                                        $label = 'reforço';
                                                    if ($i > 1)
                                                        $label = 'reforços';
                                                @endphp
                                                <option value="{{ $i }}">{{ $i }} {{ $label }}</option>
                        @endfor
                    </select>
                    @error('balloons') <span class="error">{{ $message }}</span> @enderror
                </div>
                <div class="mb-3">
                    <label for="balloons_value" class="form-label fs-5">Valor total dos reforços:
                        <i class="fa-solid fa-circle-question" data-bs-toggle="tooltip" data-bs-placement="top"
                            title="Soma de todos reforços!"></i>
                    </label>
                    <div class="input-group">
                        <span class="input-group-text">R$</span>
                        <input type="text" class="form-control prefix" id="money-mask-act-value"
                            wire:model="balloons_value" value="{{ $balloons_value }}"
                            aria-describedby="Valor dos reforços">
                    </div>
                    @error('balloons_value') <span class="error">{{ $message }}</span> @enderror
                </div>
            </div>
        </div>

        <div class="col-12 col-md-6 my-0 my-md-5 pt-md-5">
            <div class="installment-card mx-md-5 my-2 p-4 p-md-5 rounded-5">
                <h3>Valor da <br>parcela mensal</h3>

                <span class="installment-value fs-1 text-danger fw-bold">{{ $installmentValue }}</span>
            </div>
        </div>
    </div>

    <div class="container" x-data="{ showProposeButton: $wire.entangle('showProposeButton') }">
        <button wire:click="calculate" class="calculate btn float-left btn-danger rounded-5 px-4">Calcular
            parcela</button>
        <button wire:click="seePropose" class="next-step btn float-end btn-purple text-white rounded-5 px-4"
            x-show="showProposeButton" x-transition.duration.500ms>
            Próxima etapa
        </button>
    </div>

    <style>
        .form-control,
        span.input-group-text,
        select.form-select {
            border-radius: 20px
        }

        ::placeholder {
            opacity: 0.6 !important;
        }

        .btn-danger {
            background-color: #e56870;
        }

        .input-form {
            margin-left: 40px;
        }

        .installment-card {
            position: relative;
        }

        .calculate {
            margin-left: 28px;
        }

        .next-step {
            margin-right: 36px;
        }
    </style>

</div>