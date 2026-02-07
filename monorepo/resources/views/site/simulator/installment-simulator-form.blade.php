<div class="container" id="simulador">
    <form wire:submit="save">
        <div class="col-12 col-lg-6 mt-md-5 p-3 p-md-5 bg-white rounded-5">
            <h1 class="text-body fw-semibold text-primary">Compre seu imóvel <br>com a entrada parcelada</h1>
            <div class="mt-4">
                <label for="gross_monthly_income" class="form-label fs-5 fw-normal d-sm-flex align-items-center gap-2">
                    Informe sua renda mensal
                    <img src="{{ Vite::asset('resources/icons/question.svg') }}" width="19" height="19" alt="Interrogação">
                </label>
                <div class="input-group mb-3">
                    <input type="text" class="form-control prefix" id="money-mask-gross" placeholder="Ex: R$ 3.500,00" wire:model="gross_monthly_income" aria-describedby="Renda bruta mensal">
                </div>
                @error('gross_monthly_income') <span class="error text-danger">{{ $message }}</span> @enderror
            </div>
            <div class="d-flex flex-column flex-sm-row mt-4 justify-content-between gap-2">
                <button type="submit" class="btn btn-simulate-payment d-inline-flex align-items-center justify-content-center gap-2 fw-medium">
                    Simular pagamento
                    <img src="{{ Vite::asset('resources/icons/money.svg') }}" width="18" height="18" alt="Cifrão">
                </button>

                <a href="https://api.whatsapp.com/send/?phone=5553991321134&text={{ $whatsappMessage }}" title="Abrir conversa no WhatsApp" class="btn btn-support d-inline-flex align-items-center justify-content-center gap-2 fw-medium" target="_blank">
                    Quero ser atendido
                    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path fill-rule="evenodd" clip-rule="evenodd" d="M10 0C4.477 0 0 4.477 0 10C0 11.89 0.525 13.66 1.438 15.168L0.546 18.2C0.494785 18.3741 0.491415 18.5587 0.536244 18.7346C0.581074 18.9104 0.672448 19.0709 0.800759 19.1992C0.929071 19.3276 1.08958 19.4189 1.26542 19.4638C1.44125 19.5086 1.62592 19.5052 1.8 19.454L4.832 18.562C6.39074 19.5049 8.17824 20.0023 10 20C15.523 20 20 15.523 20 10C20 4.477 15.523 0 10 0ZM7.738 12.263C9.761 14.285 11.692 14.552 12.374 14.577C13.411 14.615 14.421 13.823 14.814 12.904C14.8632 12.7896 14.881 12.6641 14.8655 12.5405C14.85 12.417 14.8019 12.2998 14.726 12.201C14.178 11.501 13.437 10.998 12.713 10.498C12.5619 10.3932 12.3761 10.3512 12.1946 10.3806C12.0131 10.4101 11.8502 10.5088 11.74 10.656L11.14 11.571C11.1083 11.62 11.0591 11.6551 11.0025 11.6692C10.9459 11.6833 10.886 11.6754 10.835 11.647C10.428 11.414 9.835 11.018 9.409 10.592C8.983 10.166 8.611 9.6 8.402 9.219C8.37672 9.17046 8.36957 9.11449 8.38185 9.06115C8.39413 9.00781 8.42503 8.9606 8.469 8.928L9.393 8.242C9.52525 8.12759 9.61063 7.96841 9.63277 7.79495C9.65491 7.62149 9.61226 7.44596 9.513 7.302C9.065 6.646 8.543 5.812 7.786 5.259C7.6881 5.18866 7.57369 5.14479 7.45385 5.13165C7.33402 5.11851 7.21282 5.13654 7.102 5.184C6.182 5.578 5.386 6.588 5.424 7.627C5.449 8.309 5.716 10.24 7.738 12.263Z" fill="#6FBD83" />
                    </svg>
                </a>
            </div>

            @if($showAttendance && $propertyValue && $installmentValue)
            <div class="mt-4 pt-4 divider" x-data="{ showResult: true }" x-show="showResult" x-transition.enter.duration.500ms>
                <div class="row">
                    <div class="col-12 col-md-6">
                        <span class="installment-value fs-3">{{ $installmentValue }}</span>
                        <p class="fs-6 text-muted">Valor da parcela mensal na Trilha (24 meses)</p>
                    </div>
                    <div class="col-12 col-md-6">
                        <span class="enterprise-value fs-3">{{ $propertyValue }}</span>
                        <p class="fs-6 text-muted">Valor do imóvel que cabe no seu orçamento</p>
                    </div>
                </div>
            </div>
            @endif
        </div>
    </form>
    <style>
        #simulador .text-primary {
            line-height: 1.08;
        }

        #simulador .btn-simulate-payment {
            background-color: var(--bs-purple);
            border: 1px solid var(--bs-purple);
            border-radius: 2rem;
            color: white;
            padding: .9375rem 1.25rem;
            font-size: 1rem;


            &:hover {
                background-color: #331781;

            }
        }

        #simulador .btn-support {
            background-color: transparent;
            border: 1px solid #4EA259;
            border-radius: 2rem;
            color: #4EA259;
            padding: .9375rem 1.25rem;
            font-size: 1rem;
        }

        #simulador .form-control {
            background-color: #F3F3F3;
            border: 1px solid transparent;
            border-radius: 9999px;
            padding: 1rem 1.5rem;
            transition: all 0.2s ease-out;

            &::placeholder {
                color: #7D808A;
            }

            &:focus {
                border: 1px solid #434347;
                box-shadow: none;
            }
        }

        #simulador .installment-value,
        #simulador .enterprise-value {
            color: var(--bs-purple) !important;
            font-weight: 700;
        }

        #simulador .divider {
            position: relative;

            &::before {
                content: '';
                inset: 0;
                position: absolute;
                inset: 0 0 auto 0;
                height: 1px;
                background-image: repeating-linear-gradient(to right,
                        #D9D9D9 0, #D9D9D9 12px,
                        transparent 12px 24px);
            }
        }

        @media (min-width: 768px) {

            #simulador .btn-simulate-payment,
            #simulador .btn-support {
                padding: .625rem 1.25rem;
                font-size: 1.25rem;
            }
        }
    </style>
</div>