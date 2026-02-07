<div class="container" id="simulador">
    <div class="row">
        <div class="col-12 my-5 pt-5">
            <div class="col-12 col-md-6">
                <h1>Complete os dados para <br><b>gerar uma proposta</b></h1>
            </div>

            <div class="row gx-5">
                <div class="col-md-6">
                    <div class="input-form mt-5">
                        <div class="mb-3">
                            <label for="enterprise" class="form-label fs-5">Empreendimento</label>
                            <div class="input-group">
                                <input type="text" class="form-control" wire:model="enterprise"
                                    aria-describedby="Empreendimento">
                            </div>
                            @error('enterprise') <span class="error">{{ $message }}</span> @enderror
                        </div>
                    </div>
                    <div class="input-form mt-5">
                        <div class="mb-3">
                            <label for="unity" class="form-label fs-5">Unidade</label>
                            <div class="input-group">
                                <input type="text" class="form-control" wire:model="unity" aria-describedby="Unidade">
                            </div>
                            @error('unity') <span class="error">{{ $message }}</span> @enderror
                        </div>
                    </div>
                    <div class="input-form mt-5">
                        <div class="mb-3">
                            <label for="client_name" class="form-label fs-5">Nome do Cliente</label>
                            <div class="input-group">
                                <input type="text" class="form-control" wire:model="client_name"
                                    aria-describedby="Nome do Cliente">
                            </div>
                            @error('client_name') <span class="error">{{ $message }}</span> @enderror
                        </div>
                    </div>
                    <div class="input-form mt-5">
                        <div class="mb-3">
                            <label for="partner" class="form-label fs-5">Parceiro</label>
                            <div class="input-group">
                                <input type="text" class="form-control" wire:model="partner"
                                    aria-describedby="Parceiro">
                            </div>
                            @error('partner') <span class="error">{{ $message }}</span> @enderror
                        </div>
                    </div>
                </div>
            </div>

            <div class="my-3 pt-5">
                <h3>Gerar proposta para: </h3>
                <button wire:click="buyerPropose" class="btn btn-danger rounded-5 px-4 py-2 fw-bold">Comprador</button>
                <button wire:click="sellerPropose" class="btn btn-danger rounded-5 px-4 py-2 fw-bold">Vendedor</button>
                <a href="{{ route('simulator.internal') }}" class="btn btn-dark-blue rounded-5 px-4 py-2">Voltar ao
                    simulador</a>

            </div>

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
    </style>

    @script
    <script>
        $wire.on('propose-created', (ev) => {
            window.open(ev.redirect, '_blank');
        });
    </script>
    @endscript
</div>