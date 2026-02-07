<div>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
        integrity="sha512-iecdLmaskl7CVkqkXNQ/ZH/XLlvWZOJyj7Yy7tcenmpD1ypASozpmT/E0iPtmFIB46ZmdtAc9eNBvH0H/ZpiBw=="
        crossorigin="anonymous" referrerpolicy="no-referrer" />
    <section class="p-3 p-md-5" id="section-simulator">
        <div class="container">
            <div class="row">
                <livewire:installment-simulator-form />
            </div>
        </div>

        <style>
            #section-simulator {
                background-color: #26305a;
            }

            #section-simulator input.form-control,
            #section-simulator select.form-select {
                background-color: #fff;
            }

            #section-simulator h1,
            h2 {
                color: #fff;
            }
        </style>
    </section>
    <div class="container" id="simulator">
        <div class="row">
            <div class="col-md-6 my-5 pt-5">
                <h1>Simule sua Trilha</h1>

                <div class="input-form mt-5">
                    <div class="mb-3">
                        <label for="property_value" class="form-label fs-5">Valor atual do imóvel</label>
                        <div class="input-group">
                            <span class="input-group-text">R$</span>
                            <input type="text" class="form-control prefix property-simulator-1"
                                wire:model="property_value" aria-describedby="Valor do imóvel">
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
                        <label for="balloons_value" class="form-label fs-5">Valor total dos reforços:</label>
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

            <div class="col-md-6 my-5 pt-5">
                <div class="installment-card m-5 p-5 rounded-5">
                    <h3>Valor da <br>parcela mensal</h3>

                    <span class="installment-value fs-1 text-danger fw-bold">{{ $installmentValue }}</span>

                    <div class="get-propose" x-data="{ showProposeButton: $wire.entangle('showProposeButton') }">
                        <button wire:click="seePropose"
                            class="btn btn-purple text-white col-12 col-md-auto rounded-5 px-4"
                            x-show="showProposeButton" x-transition.duration.500ms>
                            Ver proposta <i class="bi bi-eye-fill"></i>
                        </button>
                    </div>
                </div>

            </div>
            <div class="">
                <button wire:click="calculate" class="btn btn-danger col-12 col-md-auto rounded-5 px-4">Calcular
                    parcela</button>
            </div>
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

            .get-propose {
                position: absolute;
                right: -10px;
                bottom: -10px;
            }
        </style>

    </div>
</div>