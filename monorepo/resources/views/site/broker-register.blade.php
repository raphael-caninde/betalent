<x-site.template.app title="Cadastro - Trilha" body-class="broker-register-page">
  <main class="container p-3 p-md-5" style="padding-top: 5rem; padding-bottom: 7.5rem;">
      <div class="mb-5 text-center">
          <h3 class="mb-4 fs-2">Cadastro</h3>
          <div class="btn-group" role="group">
              <input type="radio" class="btn-check" name="registration_type" id="type_broker" value="broker" checked autocomplete="off">
              <label class="btn btn-outline-danger px-5 py-3 rounded-start-5" for="type_broker">Sou Corretor</label>

              <input type="radio" class="btn-check" name="registration_type" id="type_company" value="company" autocomplete="off">
              <label class="btn btn-outline-danger px-5 py-3 rounded-end-5" for="type_company">Sou Imobiliária</label>
          </div>
      </div>

      <div id="broker-form-container">
          <h1 id="titleBrokerStep1" class="mb-4 fs-2">Crie a sua conta - Corretor</h1>
          <form id="brokerStep1" class="needs-validation">
              <div class="row">
                  <div class="col-md-6 mb-4">
                      <label class="form-label">Selecione sua Imobiliária*</label>
                      <select class="form-select" name="company_id" required>
                          <option value="">Selecione uma imobiliária</option>
                          @foreach($companies as $company)
                              <option value="{{ $company->id }}">
                                {{ $company->fantasy_name ?? $company->social_reason }}
                              </option>
                          @endforeach
                      </select>
                  </div>
                  <div class="col-md-6 mb-4">
                      <label class="form-label">CRECI*</label>
                      <input type="text" class="form-control" name="creci" required>
                  </div>
                  <div class="col-md-6 mb-4 position-relative">
                      <label class="form-label">Chave-pix*</label>
                      <input type="text" class="form-control" name="pix_key" id="broker_pix_key" required>
                      <div id="brokerPixInfo" class="pix-info-box">
                          Quando fecharmos negócio, já teremos os dados bancários para transferência. 😊
                      </div>
                  </div>
                  <div class="col-md-6 mb-4">
                      <label class="form-label">Tipo de Chave*</label>
                      <select class="form-select" name="pix_type" required>
                          <option value="">Selecione uma opção</option>
                          <option value="CPF">CPF</option>
                          <option value="CNPJ">CNPJ</option>
                          <option value="EMAIL">Email</option>
                          <option value="PHONE">Telefone</option>
                          <option value="EVP">Aleatória</option>
                      </select>
                  </div>
                  <div class="col-md-6 mb-4">
                      <label class="form-label">N° da conta*</label>
                      <input type="text" class="form-control" name="account_number" required>
                  </div>
                  <div class="col-md-6 mb-4">
                      <label class="form-label">Agência*</label>
                      <input type="text" class="form-control" name="branch_number" required>
                  </div>
                  <div class="col-md-6 mb-4 position-relative">
                      <label class="form-label">E-mail*</label>
                      <input type="email" class="form-control" name="user_email" id="broker_user_email" required>
                      <div id="brokerEmailFeedback" class="email-feedback"></div>
                  </div>
                  <div class="col-md-6 mb-4">
                      <label class="form-label">Senha*</label>
                      <input type="password" class="form-control" name="user_password" required>
                  </div>
              </div>

              <div class="text-end">
                  <button type="button" class="btn btn-danger rounded-5 px-4" onclick="nextBrokerStep()">Próximo</button>
              </div>
          </form>
          <div id="titleBrokerStep2" class="d-none d-inline-flex align-items-center mb-4">
              <h1 class="fs-2 mb-0">Seus Dados Pessoais</h1>
          </div>

          <form id="brokerStep2" class="needs-validation d-none">
              <div class="row">
                  <div class="col-md-6 mb-4">
                      <label class="form-label">CPF*</label>
                      <input id="broker_cpf" type="text" class="form-control" name="responsible_cpf" maxlength="14" required>
                  </div>
                  <div class="col-md-6 mb-4">
                      <label class="form-label">Nome Completo*</label>
                      <input type="text" class="form-control" name="responsible_name" required>
                  </div>
                  <div class="col-md-6 mb-4">
                      <label class="form-label">RG</label>
                      <input type="text" class="form-control" name="responsible_rg">
                  </div>
                  <div class="col-md-6 mb-4">
                      <label class="form-label">Profissão*</label>
                      <input type="text" class="form-control" name="responsible_profession" required>
                  </div>
                  <div class="col-md-6 mb-4">
                      <label class="form-label">Telefone*</label>
                      <input type="tel" class="phone form-control" name="responsible_phone" maxlength="15" required>
                  </div>
                  <div class="col-md-6 mb-4">
                      <label class="form-label">E-mail*</label>
                      <input type="email" class="form-control" name="responsible_email" required>
                  </div>
                  <div class="col-md-6 mb-4">
                      <label class="form-label">Estado civil</label>
                      <select class="form-select" name="responsible_marital_status">
                          <option value="">Selecione uma opção</option>
                          <option value="married">casado</option>
                          <option value="single">solteiro</option>
                          <option value="stable union">união estável</option>
                          <option value="divorced">divorciado</option>
                      </select>
                  </div>
                  <div class="col-md-6 mb-4">
                      <div class="d-flex justify-content-between align-items-center">
                          <label class="form-label mb-0">Endereço</label>
                      </div>
                      <div class="input-group mt-2">
                          <input type="text" class="form-control" name="responsible_address" id="broker_responsible_address" placeholder="Selecione um endereço">
                          <button type="button" class="address-btn btn" data-bs-toggle="modal" data-bs-target="#addressModal" data-target-input="broker_responsible_address">
                              <img src="{{ Vite::asset('resources/icons/plus.svg') }}" width="14" height="14">
                          </button>
                      </div>
                  </div>
              </div>

              <div class="text-end d-flex justify-content-end gap-3">
                  <button type="button" class="btn btn-outline-secondary rounded-5 px-4" onclick="prevBrokerStep()">Voltar</button>
                  <button type="button" class="btn btn-danger rounded-5 px-4" onclick="submitBroker()">Cadastrar</button>
              </div>
          </form>
      </div>
      <div id="company-form-container" class="d-none">
        <h1 id="titleStep1" class="mb-4 fs-2">Crie sua conta - Imobiliária</h1>
        <form id="step1" class="needs-validation">
            <div class="row">
                <div class="col-md-6 mb-4">
                    <label class="form-label">CNPJ</label>
                    <input id="cnpj" type="text" maxlength="18" class="form-control" name="cnpj">
                </div>
                <div class="col-md-6 mb-4">
                    <label class="form-label">Nome da Imobiliária*</label>
                    <input type="text" class="form-control" name="company_name" required>
                </div>
                <div class="col-md-6 mb-4">
                    <label class="form-label">CRECI*</label>
                    <input type="text" class="form-control" name="creci" required>
                </div>
                <div class="col-md-6 mb-4">
                    <label class="form-label">E-mail da Imobiliária*</label>
                    <input type="email" class="form-control" name="company_email" required>
                </div>
                <div class="col-md-6 mb-4">
                    <label class="form-label">Telefone*</label>
                    <input type="tel" class="phone form-control" name="company_phone" maxlength="15" required>
                </div>
                <div class="col-md-6 mb-4">
                    <div class="d-flex justify-content-between align-items-center">
                        <label class="form-label mb-0">Endereço</label>
                    </div>
                    <div class="input-group mt-2">
                        <input type="text" class="form-control" name="company_address" id="company_address" placeholder="Selecione um endereço">
                        <button type="button" class="address-btn btn" data-bs-toggle="modal" data-bs-target="#addressModal" data-target-input="company_address">
                            <img src="{{ Vite::asset('resources/icons/plus.svg') }}" width="14" height="14">
                        </button>
                    </div>
                </div>
                <div class="col-md-6 mb-4 position-relative">
                  <label class="form-label">Chave-pix*</label>
                  <input type="text" class="form-control" name="pix_key" id="pix_key" required>

                  <div id="pixInfo" class="pix-info-box">
                      Quando fecharmos negócio, já teremos os dados bancários para transferência. 😊
                  </div>
                </div>
                <div class="col-md-6 mb-4">
                    <label class="form-label">Tipo de Chave*</label>
                    <select class="form-select" name="pix_type" required>
                        <option value="">Selecione uma opção</option>
                        <option value="CPF">CPF</option>
                        <option value="CNPJ">CNPJ</option>
                        <option value="EMAIL">Email</option>
                        <option value="PHONE">Telefone</option>
                        <option value="EVP">Aleatória</option>
                    </select>
                </div>
                <div class="col-md-6 mb-4">
                    <label class="form-label">N° da conta*</label>
                    <input type="text" class="form-control" name="account_number" required>
                </div>
                <div class="col-md-6 mb-4">
                    <label class="form-label">Agência*</label>
                    <input type="text" class="form-control" name="branch_number" required>
                </div>
                <div class="col-md-6 mb-4 position-relative">
                  <label class="form-label">E-mail*</label>
                  <input type="email" class="form-control" name="user_email" id="user_email" required>
                  <div id="emailFeedback" class="email-feedback"></div>
                </div>
                <div class="col-md-6 mb-4">
                    <label class="form-label">Senha*</label>
                    <input type="password" class="form-control" name="user_password" required>
                </div>
            </div>

            <div class="text-end">
                <button type="button" class="btn btn-danger rounded-5 px-4" onclick="nextStep()">Próximo</button>
            </div>
        </form>
        <div id="titleStep2" class="d-none d-inline-flex align-items-center mb-4">
            <h1 class="fs-2 mb-0">Cadastre um responsável</h1>
            <div class="rounded-circle info-icon ms-2"
                data-bs-toggle="tooltip"
                data-bs-placement="top"
                data-bs-title="Cadastre os dados do responsável pela sua imobiliária. 🙂">
                <img src="{{ Vite::asset('resources/icons/info.svg') }}" width="12" height="12" alt="Informações adicionais">
            </div>
        </div>

        <div id="checkboxStep2" class="d-none mb-4">
            <input class="form-check-input mt-0" type="checkbox" id="useSameData" name="use_same_data">
            <label class="form-check-label" for="useSameData">
                Utilizar mesmos dados da imobiliária
            </label>
        </div>
        <form id="step2" class="needs-validation d-none">
            <div class="row">
                <div class="col-md-6 mb-4">
                    <label class="form-label">CPF*</label>
                    <input id="cpf" type="text" class="form-control" name="responsible_cpf" maxlength="14" required>
                </div>
                <div class="col-md-6 mb-4">
                    <label class="form-label">Nome do responsável*</label>
                    <input type="text" class="form-control" name="responsible_name" required>
                </div>
                <div class="col-md-6 mb-4">
                    <label class="form-label">RG</label>
                    <input type="text" class="form-control" name="responsible_rg">
                </div>
                <div class="col-md-6 mb-4">
                    <label class="form-label">Profissão*</label>
                    <input type="text" class="form-control" name="responsible_profession" required>
                </div>
                <div class="col-md-6 mb-4">
                    <label class="form-label">Telefone*</label>
                    <input type="tel" class="phone form-control" name="responsible_phone" maxlength="15" required>
                </div>
                <div class="col-md-6 mb-4">
                    <label class="form-label">E-mail*</label>
                    <input type="email" class="form-control" name="responsible_email" required>
                </div>
                <div class="col-md-6 mb-4">
                    <label class="form-label">Estado civil</label>
                    <select class="form-select" name="responsible_marital_status">
                        <option value="">Selecione uma opção</option>
                        <option value="married">casado</option>
                        <option value="single">solteiro</option>
                        <option value="stable union">união estável</option>
                        <option value="divorced">divorciado</option>
                    </select>
                </div>
                <div class="col-md-6 mb-4">
                    <div class="d-flex justify-content-between align-items-center">
                        <label class="form-label mb-0">Endereço</label>
                    </div>
                    <div class="input-group mt-2">
                        <input type="text" class="form-control" name="responsible_address" id="responsible_address" placeholder="Selecione um endereço">
                        <button type="button" class="address-btn btn" data-bs-toggle="modal" data-bs-target="#addressModal" data-target-input="responsible_address">
                            <img src="{{ Vite::asset('resources/icons/plus.svg') }}" width="14" height="14">
                        </button>
                    </div>
                </div>
            </div>

            <div class="text-end d-flex justify-content-end gap-3">
                <button type="button" class="btn btn-outline-secondary rounded-5 px-4" onclick="prevStep()">Voltar</button>
                <button type="button" class="btn btn-danger rounded-5 px-4" onclick="submitAndRedirect()">Próximo</button>
            </div>
        </form>
      </div>
    </main>

    <!-- Modal cadastro de endereço -->
    <div class="modal fade" id="addressModal" tabindex="-1" aria-labelledby="addressModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="addressModalLabel">Criar</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    <form id="addressForm">
                        <div class="row">
                            <div class="col-md-6 mb-3">
                                <label class="form-label">CEP</label>
                                <input type="text" class="form-control" id="modal_cep" name="cep">
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Cidade*</label>
                                <select class="form-select" id="modal_city" name="city" required>
                                    <option value="">Selecione uma opção</option>
                                    <option value="Pelotas">Pelotas</option>
                                </select>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Rua*</label>
                                <input type="text" class="form-control" id="modal_street" name="street" required>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Bairro*</label>
                                <input type="text" class="form-control" id="modal_neighborhood" name="neighborhood" required>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Número*</label>
                                <input type="number" class="form-control" id="modal_number" name="number" min="0" required>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Complemento</label>
                                <input type="text" class="form-control" id="modal_complement" name="complement">
                            </div>
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-outline-secondary rounded-5 px-4" data-bs-dismiss="modal">Cancelar</button>
                    <button type="button" class="btn btn-danger rounded-5 px-4" id="createAddressBtn">Criar</button>
                </div>
            </div>
        </div>
    </div>

    <!-- Toast CEP -->
    <div class="toast-container position-fixed top-0 end-0 p-3">
        <div id="errorToast" class="toast" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="toast-header bg-danger text-white">
                <strong class="me-auto">Erro ao buscar o CEP</strong>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
            <div class="toast-body">
                Não foi possível buscar informações do CEP.
            </div>
        </div>
    </div>
</x-site.template.app>

<style>

    .broker-register-page h3 {
        font-size: 1.5rem !important;
        color: #000000 !important;
    }

    .broker-register-page .btn-outline-danger {
        color: #674EA7 !important;
        border-color: #674EA7 !important;
    }

    .broker-register-page .btn-outline-danger:hover,
    .broker-register-page .btn-outline-danger:focus {
        background-color: #674EA7 !important;
        border-color: #674EA7 !important;
        color: #ffffff !important;
    }

    .broker-register-page .btn-outline-danger:checked,
    .broker-register-page .btn-check:checked + .btn-outline-danger {
        background-color: #674EA7 !important;
        border-color: #674EA7 !important;
        color: #ffffff !important;
    }

    .broker-register-page {
        background-color: #ffffff;
    }

    .broker-register-page h1 {
        color: #5D5D5D;
    }

    .broker-register-page .form-label {
        color: #5D5D5D !important;
        font-weight: 500;
    }

    .broker-register-page .form-control,
    .broker-register-page .form-select {
        background-color: #F3F3F3;
        border: none;
        border-radius: 3.125rem;
        padding: .75rem 1rem;
        font-size: .875rem;
        transition: all 0.2s ease-out;

        &:focus {
            background-color: #FFFFFF !important;
        }
    }

    .broker-register-page .form-check-input {
        width: 1.25rem;
        height: 1.25rem;
        border-radius: 50%;
        background-color: #F3F3F3;

        &:checked {
            background-color: #e56870;
            border-color: #d45963;
        }
    }

    /* endereço */
    .broker-register-page .input-group {
        border-radius: 3.125rem;
        background-color: #F3F3F3;
        transition: all 0.2s ease-out;

        &:focus-within {
            color: var(--bs-body-color);
            background-color: var(--bs-body-bg);
            border-color: #86b7fe;
            box-shadow: 0 0 0 0.25rem rgba(13, 110, 253, 0.25);
        }
    }

    .broker-register-page .input-group .form-control {
        border: none;
        background-color: transparent;

        &:focus {
            background-color: transparent !important;
            box-shadow: none;
        }
    }

    .broker-register-page .address-btn {
        background-color: #dee2e6;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 0 3.125rem 3.125rem 0;

        &:hover,
        &:focus-visible {
            background-color: #dee2e6;
            opacity: 0.8;
        }
    }

    .broker-register-page .form-check-label {
        font-weight: 400;
        color: #5D5D5D;
        margin-left: .375rem;
    }

    /* modal */
    .broker-register-page .modal-dialog {
        margin: 9rem auto;
    }

    .broker-register-page .modal-content {
        border-radius: 1rem;
    }

    .broker-register-page .modal-header {
        border: none;
        padding: 1.5rem;
    }

    .broker-register-page .modal-title {
        color: #5D5D5D;
        font-weight: 600;
    }

    .broker-register-page .modal-body {
        padding: 0 1.5rem;
    }

    .broker-register-page .modal-footer {
        border: none;
    }

    /* toast */
    .broker-register-page .toast {
        border-radius: .5rem;
        overflow: hidden;
    }

    .broker-register-page .toast-body {
        background-color: #ffffff;
        color: #5D5D5D;
    }

    .broker-register-page .pix-info-box {
      position: absolute;
      top: 100%;
      left: 0;
      right: 0;
      margin-top: 0.5rem;
      background-color: #263058;
      color: #ffffff;
      padding: 0.75rem 1rem;
      border-radius: 0.5rem;
      font-size: 0.875rem;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
      opacity: 0;
      visibility: hidden;
      transition: opacity 0.3s ease, visibility 0.3s ease;
      z-index: 1000;
  }

  .broker-register-page .pix-info-box.show {
      opacity: 1;
      visibility: visible;
  }

  .broker-register-page .pix-info-box::before {
      content: '';
      position: absolute;
      top: -8px;
      left: 20px;
      width: 0;
      height: 0;
      border-left: 8px solid transparent;
      border-right: 8px solid transparent;
      border-bottom: 8px solid #263058;
  }

  .broker-register-page .email-feedback {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    margin-top: 0.25rem;
    padding: 0.5rem 1rem;
    border-radius: 0.5rem;
    font-size: 0.875rem;
    transition: opacity 0.3s ease;
    z-index: 1000;
  }

  .broker-register-page .email-feedback.valid {
      background-color: #d4edda;
      color: #155724;
      border: 1px solid #c3e6cb;
  }

  .broker-register-page .email-feedback.invalid {
      background-color: #f8d7da;
      color: #721c24;
      border: 1px solid #f5c6cb;
  }

  .broker-register-page .email-feedback.checking {
      background-color: #d1ecf1;
      color: #0c5460;
      border: 1px solid #bee5eb;
  }

  .broker-register-page .form-control.email-valid {
      border: 2px solid #28a745;
  }

  .broker-register-page .form-control.email-invalid {
      border: 2px solid #dc3545;
  }
</style>

<script>
    document.querySelectorAll('input[name="registration_type"]').forEach(radio => {
      radio.addEventListener('change', (e) => {
        if (e.target.value === 'broker') {
          document.getElementById('broker-form-container').classList.remove('d-none');
          document.getElementById('company-form-container').classList.add('d-none');
        } else {
          document.getElementById('broker-form-container').classList.add('d-none');
          document.getElementById('company-form-container').classList.remove('d-none');
        }
      });
    });

    const nextBrokerStep = () => {
      const form = document.getElementById('brokerStep1');
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      form.classList.add("d-none");
      document.getElementById('titleBrokerStep1').classList.add("d-none");

      document.getElementById('brokerStep2').classList.remove("d-none");
      document.getElementById('titleBrokerStep2').classList.remove("d-none");
    }

    const prevBrokerStep = () => {
      document.getElementById('brokerStep2').classList.add("d-none");
      document.getElementById('titleBrokerStep2').classList.add("d-none");

      document.getElementById('brokerStep1').classList.remove("d-none");
      document.getElementById('titleBrokerStep1').classList.remove("d-none");
    }

    const submitBroker = () => {
      const form1 = document.getElementById('brokerStep1');
      const form2 = document.getElementById('brokerStep2');

      if (!form1.checkValidity()) {
        prevBrokerStep();
        form1.reportValidity();
        return;
      }

      if (!form2.checkValidity()) {
        form2.reportValidity();
        return;
      }

      const userEmailInput = document.getElementById('broker_user_email');
      if (userEmailInput && userEmailInput.classList.contains('email-invalid')) {
        alert('Por favor, utilize um e-mail válido e disponível.');
        prevBrokerStep();
        userEmailInput.focus();
        return;
      }

      const formData = new FormData();

      const form1Inputs = form1.querySelectorAll('input, select');
      form1Inputs.forEach(input => {
        if (input.name && input.value) {
          formData.append(input.name, input.value);
        }
      });

      const form2Inputs = form2.querySelectorAll('input, select');
      form2Inputs.forEach(input => {
        if (input.name && input.value) {
          formData.append(input.name, input.value);
        }
      });

      fetch("{{ route('site.broker-register.store') }}", {
        method: 'POST',
        headers: {
          'X-CSRF-TOKEN': '{{ csrf_token() }}',
          'Accept': 'application/json',
          'X-Requested-With': 'XMLHttpRequest'
        },
        body: formData
      })
      .then(response => {
        if (response.status === 422) {
          return response.json().then(errorData => {
            throw new ValidationError('Erro de validação', errorData);
          });
        }

        if (!response.ok) {
          throw new Error(`Erro HTTP: ${response.status}`);
        }

        return response.json();
      })
      .then(data => {
        if (data.success) {
          window.location.href = "{{ route('site.broker-panel') }}";
        } else {
          alert('Erro ao criar conta: ' + (data.message || 'Erro desconhecido'));
        }
      })
      .catch(error => {
        console.error('Erro:', error);

        if (error instanceof ValidationError) {
          let errorMessages = [];
          const errors = error.errors.errors || error.errors;

          for (let field in errors) {
            errorMessages.push(...errors[field]);
          }

          alert('Erros de validação:\n' + errorMessages.join('\n'));
        } else {
          alert('Erro ao criar conta. Tente novamente.');
        }
      });
    }

    const elements = {
        step1: document.getElementById('step1'),
        step2: document.getElementById('step2'),
        titleStep1: document.getElementById('titleStep1'),
        titleStep2: document.getElementById('titleStep2'),
        checkboxStep2: document.getElementById('checkboxStep2')
    }
    let currentStep = 1;
    const dashboard = "{{ route('site.broker-panel') }}";

    const nextStep = () => {
        if (!elements.step1.checkValidity()) {
            elements.step1.reportValidity();
            return;
        }

        elements.step1.classList.add("d-none");
        elements.titleStep1.classList.add("d-none");

        currentStep++;

        elements.step2.classList.remove("d-none");
        elements.titleStep2.classList.remove("d-none");
        elements.checkboxStep2.classList.remove("d-none");
    }

    const prevStep = () => {
        elements.step2.classList.add("d-none");
        elements.titleStep2.classList.add("d-none");
        elements.checkboxStep2.classList.add("d-none");

        currentStep--;

        elements.step1.classList.remove("d-none");
        elements.titleStep1.classList.remove("d-none");
    }

    const submitAndRedirect = () => {
        if (!elements.step1.checkValidity()) {
            prevStep();
            elements.step1.reportValidity();
            return;
        }

        if (!elements.step2.checkValidity()) {
            elements.step2.reportValidity();
            return;
        }

        const userEmailInput = document.getElementById('user_email');
        if (userEmailInput && userEmailInput.classList.contains('email-invalid')) {
            alert('Por favor, utilize um e-mail válido e disponível.');
            prevStep();
            userEmailInput.focus();
            return;
        }

        const formData = new FormData();

        const step1Inputs = elements.step1.querySelectorAll('input, select');
        step1Inputs.forEach(input => {
            if (input.name && input.value) {
                formData.append(input.name, input.value);
            }
        });

        const step2Inputs = elements.step2.querySelectorAll('input, select');
        step2Inputs.forEach(input => {
            if (input.name && input.value) {
                formData.append(input.name, input.value);
            }
        });

        fetch("{{ route('site.broker-register.store') }}", {
            method: 'POST',
            headers: {
                'X-CSRF-TOKEN': '{{ csrf_token() }}',
                'Accept': 'application/json',
                'X-Requested-With': 'XMLHttpRequest'
            },
            body: formData
        })
        .then(response => {
            if (response.status === 422) {
                return response.json().then(errorData => {
                    throw new ValidationError('Erro de validação', errorData);
                });
            }

            if (!response.ok) {
                throw new Error(`Erro HTTP: ${response.status}`);
            }

            return response.json();
        })
        .then(data => {
            if (data.success) {
                window.location.href = dashboard;
            } else {
                alert('Erro ao criar conta: ' + (data.message || 'Erro desconhecido'));
            }
        })
        .catch(error => {
            console.error('Erro:', error);

            if (error instanceof ValidationError) {
                let errorMessages = [];
                const errors = error.errors.errors || error.errors;

                for (let field in errors) {
                    errorMessages.push(...errors[field]);
                }

                alert('Erros de validação:\n' + errorMessages.join('\n'));
            } else {
                alert('Erro ao criar conta. Tente novamente.');
            }
        });
    }
    class ValidationError extends Error {
        constructor(message, errors) {
            super(message);
            this.name = 'ValidationError';
            this.errors = errors;
        }
    }

    document.getElementById('useSameData').addEventListener('change', (e) => {
        if (e.target.checked) {
            document.querySelector('[name="responsible_phone"]').value = document.querySelector('[name="company_phone"]').value;
            document.querySelector('[name="responsible_email"]').value = document.querySelector('[name="company_email"]').value;
            document.querySelector('[name="responsible_address"]').value = document.querySelector('[name="company_address"]').value;
        } else {
            document.querySelector('[name="responsible_phone"]').value = '';
            document.querySelector('[name="responsible_email"]').value = '';
            document.querySelector('[name="responsible_address"]').value = '';
        }
    });

    const cpfInput = document.getElementById("cpf");
    if (cpfInput) {
        cpfInput.addEventListener("input", (e) => {
            let value = e.target.value.replace(/\D/g, '');
            value = value.replace(/(\d{3})(\d)/, '$1.$2');
            value = value.replace(/(\d{3})(\d)/, '$1.$2');
            value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
            e.target.value = value;
        });
    }

    const brokerCpfInput = document.getElementById("broker_cpf");
    if (brokerCpfInput) {
      brokerCpfInput.addEventListener("input", (e) => {
        let value = e.target.value.replace(/\D/g, '');
        value = value.replace(/(\d{3})(\d)/, '$1.$2');
        value = value.replace(/(\d{3})(\d)/, '$1.$2');
        value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
        e.target.value = value;
      });
    }

    const cnpjInput = document.getElementById("cnpj");
    if (cnpjInput) {
        cnpjInput.addEventListener("input", (e) => {
          let value = e.target.value.replace(/\D/g, '');
          value = value.replace(/^(\d{2})(\d)/, '$1.$2');
          value = value.replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3');
          value = value.replace(/\.(\d{3})(\d)/, '.$1/$2');
          value = value.replace(/(\d{4})(\d)/, '$1-$2');
          e.target.value = value;
        });
    }

    const phoneInputs = document.querySelectorAll(".phone");
    phoneInputs.forEach(input => {
        input.addEventListener("input", (e) => {
            let value = e.target.value.replace(/\D/g, '');
            value = value.replace(/(\d{2})(\d)/, '($1) $2');
            value = value.replace(/(\d{5})(\d)/, '$1-$2');
            e.target.value = value;
        })
    });

    const pixKeyInput = document.getElementById('pix_key');
    const pixInfoBox = document.getElementById('pixInfo');
    let pixInfoTimeout = null;

    if (pixKeyInput && pixInfoBox) {
      pixKeyInput.addEventListener('focus', () => {
        if (pixInfoTimeout) {
          clearTimeout(pixInfoTimeout);
        }

        pixInfoBox.classList.add('show');

        pixInfoTimeout = setTimeout(() => {
          pixInfoBox.classList.remove('show');
        }, 5000);
      });

      pixKeyInput.addEventListener('blur', () => {
        if (pixInfoTimeout) {
            clearTimeout(pixInfoTimeout);
        }
        pixInfoBox.classList.remove('show');
      });
  }

    const brokerPixKeyInput = document.getElementById('broker_pix_key');
    const brokerPixInfoBox = document.getElementById('brokerPixInfo');
    let brokerPixInfoTimeout = null;

    if (brokerPixKeyInput && brokerPixInfoBox) {
        brokerPixKeyInput.addEventListener('focus', () => {
            if (brokerPixInfoTimeout) {
              clearTimeout(brokerPixInfoTimeout);
            }

            brokerPixInfoBox.classList.add('show');

            brokerPixInfoTimeout = setTimeout(() => {
              brokerPixInfoBox.classList.remove('show');
            }, 5000);
        });

        brokerPixKeyInput.addEventListener('blur', () => {
          if (brokerPixInfoTimeout) {
            clearTimeout(brokerPixInfoTimeout);
          }
          brokerPixInfoBox.classList.remove('show');
        });
    }

    const debounce = (func, wait) => {
      let timeout;
      return function executedFunction(...args) {
          const later = () => {
              clearTimeout(timeout);
              func(...args);
          };
          clearTimeout(timeout);
          timeout = setTimeout(later, wait);
      };
    };

    const userEmailInput = document.getElementById('user_email');
    const emailFeedback = document.getElementById('emailFeedback');

  if (userEmailInput && emailFeedback) {
    const checkEmailAvailability = async (email) => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!email) {
          emailFeedback.textContent = '';
          emailFeedback.className = 'email-feedback';
          userEmailInput.classList.remove('email-valid', 'email-invalid');
          return;
      }

      if (!emailRegex.test(email)) {
        emailFeedback.textContent = 'Formato de e-mail inválido.';
        emailFeedback.className = 'email-feedback invalid';
        userEmailInput.classList.remove('email-valid');
        userEmailInput.classList.add('email-invalid');
        return;
      }

      try {
          const response = await fetch("{{ route('broker.check-email') }}", {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-CSRF-TOKEN': '{{ csrf_token() }}',
              'Accept': 'application/json',
              'X-Requested-With': 'XMLHttpRequest'
            },
            body: JSON.stringify({ email: email })
          });

          const data = await response.json();

          if (data.available) {
            emailFeedback.textContent = '';
            emailFeedback.className = 'email-feedback';
            userEmailInput.classList.remove('email-invalid', 'email-valid');
          } else {
            emailFeedback.textContent = data.message;
            emailFeedback.className = 'email-feedback invalid';
            userEmailInput.classList.remove('email-valid');
            userEmailInput.classList.add('email-invalid');
          }
      } catch (error) {
          emailFeedback.textContent = 'Erro ao verificar disponibilidade.';
          emailFeedback.className = 'email-feedback invalid';
          userEmailInput.classList.remove('email-valid');
          userEmailInput.classList.add('email-invalid');
      }
    };

    const debouncedCheckEmail = debounce((email) => {
        checkEmailAvailability(email);
    }, 500);

    userEmailInput.addEventListener('input', (e) => {
        debouncedCheckEmail(e.target.value);
    });

    userEmailInput.addEventListener('blur', (e) => {
        if (e.target.value) {
            checkEmailAvailability(e.target.value);
        }
    });
  }

  const brokerUserEmailInput = document.getElementById('broker_user_email');
  const brokerEmailFeedback = document.getElementById('brokerEmailFeedback');

  if (brokerUserEmailInput && brokerEmailFeedback) {
    const checkBrokerEmailAvailability = async (email) => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!email) {
        brokerEmailFeedback.textContent = '';
        brokerEmailFeedback.className = 'email-feedback';
        brokerUserEmailInput.classList.remove('email-valid', 'email-invalid');
        return;
      }

      if (!emailRegex.test(email)) {
        brokerEmailFeedback.textContent = 'Formato de e-mail inválido.';
        brokerEmailFeedback.className = 'email-feedback invalid';
        brokerUserEmailInput.classList.remove('email-valid');
        brokerUserEmailInput.classList.add('email-invalid');
        return;
      }

      try {
        const response = await fetch("{{ route('broker.check-email') }}", {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': '{{ csrf_token() }}',
            'Accept': 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
          },
          body: JSON.stringify({ email: email })
        });

        const data = await response.json();

        if (data.available) {
          brokerEmailFeedback.textContent = '';
          brokerEmailFeedback.className = 'email-feedback';
          brokerUserEmailInput.classList.remove('email-invalid', 'email-valid');
        } else {
          brokerEmailFeedback.textContent = data.message;
          brokerEmailFeedback.className = 'email-feedback invalid';
          brokerUserEmailInput.classList.remove('email-valid');
          brokerUserEmailInput.classList.add('email-invalid');
        }
      } catch (error) {
        brokerEmailFeedback.textContent = 'Erro ao verificar disponibilidade.';
        brokerEmailFeedback.className = 'email-feedback invalid';
        brokerUserEmailInput.classList.remove('email-valid');
        brokerUserEmailInput.classList.add('email-invalid');
      }
    };

    const debouncedCheckBrokerEmail = debounce((email) => {
      checkBrokerEmailAvailability(email);
    }, 500);

    brokerUserEmailInput.addEventListener('input', (e) => {
      debouncedCheckBrokerEmail(e.target.value);
    });

    brokerUserEmailInput.addEventListener('blur', (e) => {
      if (e.target.value) {
        checkBrokerEmailAvailability(e.target.value);
      }
    });
  }
</script>