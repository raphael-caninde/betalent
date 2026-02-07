<x-site.template.app title="Editar corretor - Trilha" body-class="broker-create">
  <main class="container p-3 p-md-5" style="padding-top: 5rem; padding-bottom: 7.5rem;">
    <section>
      <div class="row justify-content-center">
        <h1 class="fs-3 mb-4">Editar corretor</h1>

        <form class="broker-create-form needs-validation" method="POST" action="{{ route('site.broker-edit.update', $broker->id) }}">
          @csrf
          @method('PUT')

          <!-- Dados pessoais -->
          <div class="row mb-4">
            <div class="col-12">
              <h3 class="text-primary fs-5 mb-3">Dados pessoais</h3>
            </div>
          </div>

          <div class="row mb-3">
            <div class="col-md-6 mb-3">
              <label for="cpf" class="form-label">CPF*</label>
              <input type="text" class="form-control" id="cpf" maxlength="14" name="cpf"
                      value="{{ old('cpf', $broker->cpf ? substr($broker->cpf, 0, 3) . '.' . substr($broker->cpf, 3, 3) . '.' . substr($broker->cpf, 6, 3) . '-' . substr($broker->cpf, 9, 2) : '') }}" required>
            </div>
            <div class="col-md-6 mb-3">
              <label for="name" class="form-label">Nome do corretor*</label>
              <input type="text" class="form-control" id="name" name="name"
                      value="{{ old('name', $broker->name) }}" required>
            </div>
          </div>

          <div class="row mb-3">
            <div class="col-md-6 mb-3">
              <label for="rg" class="form-label">RG</label>
              <input type="text" class="form-control" id="rg" name="rg"
                      value="{{ old('rg', $broker->rg) }}">
            </div>
            <div class="col-md-6 mb-3">
              <label for="profession" class="form-label">Profissão*</label>
              <input type="text" class="form-control" id="profession" name="profession"
                      value="{{ old('profession', $broker->profession) }}" required>
            </div>
          </div>

          <div class="row mb-3">
            <div class="col-md-6 mb-3">
              <label for="email" class="form-label">E-mail*</label>
              <input type="email" class="form-control" id="email" name="email"
                      value="{{ old('email', $broker->email) }}" required>
            </div>
            <div class="col-md-6 mb-3">
              <label for="phone" class="form-label">Telefone*</label>
              <input type="tel" class="form-control" id="phone" name="phone" maxlength="15"
                      value="{{ old('phone', $broker->phone) }}" required>
            </div>
          </div>

          <div class="row mb-3">
            <div class="col-md-6 mb-3">
              <label for="marital_status" class="form-label">Estado civil</label>
              <select class="form-select" id="marital_status" name="marital_status">
                <option value="">Selecione uma opção</option>
                <option value="married" {{ old('marital_status', $broker->marital_status) === 'married' ? 'selected' : '' }}>casado</option>
                <option value="single" {{ old('marital_status', $broker->marital_status) === 'single' ? 'selected' : '' }}>solteiro</option>
                <option value="stable union" {{ old('marital_status', $broker->marital_status) === 'stable union' ? 'selected' : '' }}>união estável</option>
                <option value="divorced" {{ old('marital_status', $broker->marital_status) === 'divorced' ? 'selected' : '' }}>divorciado</option>
              </select>
            </div>
            <div class="col-md-6 mb-3">
              <label for="creci" class="form-label">CRECI</label>
              @php
                $captur = $broker->capturs->first();
                $creci = $captur ? $captur->creci : null;
              @endphp
              <input type="text" class="form-control" id="creci" name="creci"
                      value="{{ old('creci', $creci) }}">
            </div>
          </div>

          <div class="row mb-3">
            <div class="col-12 mb-3">
              <div class="d-flex justify-content-between align-items-center">
                <label class="form-label mb-0">Endereço</label>
              </div>
              <div class="input-group mt-2">
                <input type="text" class="form-control" name="address" id="address"
                        placeholder="Selecione um endereço"
                        value="{{ old('address', $broker->address ? $broker->address->street . ($broker->address->number ? ', ' . $broker->address->number : '') . ($broker->address->neighborhood ? ' - ' . $broker->address->neighborhood : '') . ($broker->address->zip_code ? ' [' . $broker->address->zip_code . ']' : '') : '') }}">
                <button type="button" class="address-btn btn" data-bs-toggle="modal" data-bs-target="#addressModal">
                  <img src="{{ Vite::asset('resources/icons/plus.svg') }}" width="14" height="14">
                </button>
              </div>
            </div>
          </div>

          <!-- Dados bancários -->
          <div class="row mb-4 mt-5">
            <div class="col-12">
              <h3 class="text-primary fs-5 mb-3">Dados bancários</h3>
            </div>
          </div>

          <div class="row mb-3">
            <div class="col-md-6 mb-3">
              <label for="pix" class="form-label">PIX*</label>
              <input type="text" class="form-control" id="pix" name="pix"
                      value="{{ old('pix', $broker->bankAccount?->pix) }}" required>
            </div>
            <div class="col-md-6 mb-3">
              <label for="pix_type" class="form-label">Tipo de Chave*</label>
              <select class="form-select" id="pix_type" name="pix_type" required>
                <option value="">Selecione uma opção</option>
                <option value="cpf" {{ old('pix_type', strtolower($broker->bankAccount?->pix_type)) === 'cpf' ? 'selected' : '' }}>CPF</option>
                <option value="email" {{ old('pix_type', strtolower($broker->bankAccount?->pix_type)) === 'email' ? 'selected' : '' }}>E-mail</option>
                <option value="phone" {{ old('pix_type', strtolower($broker->bankAccount?->pix_type)) === 'phone' ? 'selected' : '' }}>Telefone</option>
              </select>
            </div>
          </div>

          <div class="row mb-3">
            <div class="col-md-6 mb-3">
              <label for="account_number" class="form-label">Número da conta*</label>
              <input type="text" class="form-control" id="account_number" name="account_number"
                      value="{{ old('account_number', $broker->bankAccount?->account_number) }}" required>
            </div>
            <div class="col-md-6 mb-3">
              <label for="branch_number" class="form-label">Número da agência*</label>
              <input type="text" class="form-control" id="branch_number" name="branch_number"
                      value="{{ old('branch_number', $broker->bankAccount?->branch_number) }}" required>
            </div>
          </div>

          <!-- Botões -->
          <div class="row mt-5">
            <div class="col-12 d-flex justify-content-end gap-3">
              <a href="{{ route('site.broker-panel') }}" class="btn btn-outline-secondary rounded-5 px-4">Cancelar</a>
              <button type="submit" class="btn btn-danger rounded-5 px-4">Atualizar</button>
            </div>
          </div>
        </form>
      </div>
    </section>

    <div class="modal fade" id="addressModal" tabindex="-1" aria-labelledby="addressModalLabel" aria-hidden="true">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="addressModalLabel">Criar Endereço</h5>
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
  </main>
</x-site.template.app>

<style>
  .broker-create {
    background-color: #ffffff;
  }

  .broker-create h1 {
    color: #5D5D5D;
  }

  .broker-create .form-label {
    color: #5D5D5D !important;
    font-weight: 500;
  }

  .broker-create .form-control,
  .broker-create .form-select {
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

  .broker-create .input-group {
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

  .broker-create .input-group .form-control {
    border: none;
    background-color: transparent;

    &:focus {
      background-color: transparent !important;
      box-shadow: none;
    }
  }

  .broker-create .address-btn {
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

  .broker-create .text-primary {
    color: #3D3B73 !important;
  }
</style>

<script>
  document.addEventListener('DOMContentLoaded', () => {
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

    const phoneInput = document.getElementById("phone");
    if (phoneInput) {
      phoneInput.addEventListener("input", (e) => {
        let value = e.target.value.replace(/\D/g, '');
        value = value.replace(/(\d{2})(\d)/, '($1) $2');
        value = value.replace(/(\d{5})(\d)/, '$1-$2');
        e.target.value = value;
      });
    }

    document.getElementById('createAddressBtn').addEventListener('click', function() {
      const addressForm = document.getElementById('addressForm');

      if (addressForm.checkValidity()) {
        const formData = {
          cep: document.getElementById('modal_cep').value,
          city: document.getElementById('modal_city').value,
          street: document.getElementById('modal_street').value,
          neighborhood: document.getElementById('modal_neighborhood').value,
          number: document.getElementById('modal_number').value,
          complement: document.getElementById('modal_complement').value
        };

        let fullAddress = formData.street;
        if (formData.number) fullAddress += ', ' + formData.number;
        if (formData.neighborhood) fullAddress += ' - ' + formData.neighborhood;
        if (formData.cep) fullAddress += ' [' + formData.cep + ']';

        const addressInput = document.getElementById('address');
        addressInput.value = fullAddress;

        const modal = bootstrap.Modal.getInstance(document.getElementById('addressModal'));
        modal.hide();
      } else {
        addressForm.reportValidity();
      }
    });

    const form = document.querySelector('.broker-create-form');
    form.addEventListener('submit', function(e) {
      if (!form.checkValidity()) {
        e.preventDefault();
        e.stopPropagation();
        form.reportValidity();
      }
    });
  });
</script>