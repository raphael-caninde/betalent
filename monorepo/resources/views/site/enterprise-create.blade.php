<x-site.template.app title="Cadastrar Empreendimento - Trilha" body-class="enterprise-create">
    <main class="container p-3 p-md-5" style="padding-top: 5rem; padding-bottom: 7.5rem;">
      <h1 class="fs-3 mb-4">Cadastrar Novo Empreendimento</h1>

      <form id="enterpriseForm" class="needs-validation" method="POST" action="{{ route('site.enterprise-create.store') }}">
        @csrf

        <div class="row mb-4">
          <div class="col-12">
            <h3 class="text-primary fs-5 mb-3">Informações Básicas</h3>
          </div>

          <div class="col-md-12 mb-3">
            <label for="name" class="form-label">Nome do Empreendimento*</label>
            <input type="text" class="form-control" id="name" name="name" value="{{ old('name') }}" required>
          </div>

          <div class="col-md-12 mb-3">
            <label for="description" class="form-label">Descrição*</label>
            <textarea class="form-control" id="description" name="description" rows="4" style="resize: none;" required>{{ old('description') }}</textarea>
          </div>
        </div>

        <div class="row mb-4">
          <div class="col-12">
            <h3 class="text-primary fs-5 mb-3">Endereço</h3>
          </div>

          <div class="col-md-6 mb-3">
            <label for="cep" class="form-label">CEP</label>
            <input type="text" class="form-control" id="cep" name="cep" maxlength="9" value="{{ old('cep') }}">
          </div>

          <div class="col-md-6 mb-3">
            <label for="city" class="form-label">Cidade*</label>
            <select class="form-select" id="city" name="city" required>
              <option value="">Selecione uma opção</option>
              <option value="Pelotas" {{ old('city') == 'Pelotas' ? 'selected' : '' }}>Pelotas</option>
            </select>
          </div>

          <div class="col-md-6 mb-3">
            <label for="street" class="form-label">Rua*</label>
            <input type="text" class="form-control" id="street" name="street" value="{{ old('street') }}" required>
          </div>

          <div class="col-md-6 mb-3">
            <label for="neighborhood" class="form-label">Bairro*</label>
            <input type="text" class="form-control" id="neighborhood" name="neighborhood" value="{{ old('neighborhood') }}" required>
          </div>

          <div class="col-md-6 mb-3">
            <label for="number" class="form-label">Número*</label>
            <input type="text" class="form-control" id="number" name="number" value="{{ old('number') }}" required>
          </div>

          <div class="col-md-6 mb-3">
            <label for="complement" class="form-label">Complemento</label>
            <input type="text" class="form-control" id="complement" name="complement" value="{{ old('complement') }}">
          </div>
        </div>
        <div class="row mt-5">
          <div class="col-12 d-flex justify-content-end gap-3">
            <a href="{{ route('site.broker-panel') }}" class="btn btn-outline-secondary rounded-5 px-4">
              Cancelar
            </a>
            <button type="submit" class="btn btn-danger rounded-5 px-5">
              Cadastrar
            </button>
          </div>
        </div>
      </form>
    </main>
  </x-site.template.app>

  <style>
    .enterprise-create {
      background-color: #ffffff;
    }

    .enterprise-create h1 {
      color: #5D5D5D;
    }

    .enterprise-create .text-primary {
      color: #3D3B73 !important;
    }

    .enterprise-create .form-label {
      color: #5D5D5D !important;
      font-weight: 500;
    }

    .enterprise-create .form-control,
    .enterprise-create .form-select {
      background-color: #F3F3F3;
      border: none;
      border-radius: 3.125rem;
      padding: .75rem 1rem;
      font-size: .875rem;
      transition: all 0.2s ease-out;
    }

    .enterprise-create .form-control:focus,
    .enterprise-create .form-select:focus {
      background-color: #FFFFFF !important;
    }

    .enterprise-create textarea.form-control {
      border-radius: 1.5rem;
    }
  </style>

<script>
    document.addEventListener('DOMContentLoaded', () => {
        const cepInput = document.getElementById('cep');
        if (cepInput) {
        cepInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 8) value = value.slice(0, 8);
            if (value.length > 5) {
            value = value.replace(/^(\d{5})(\d)/, '$1-$2');
            }
            e.target.value = value;
        });

        cepInput.addEventListener('blur', async (e) => {
            const cep = e.target.value.replace(/\D/g, '');

            if (cep.length === 8) {
            try {
                const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
                const data = await response.json();

                if (!data.erro) {
                document.getElementById('street').value = data.logradouro || '';
                document.getElementById('neighborhood').value = data.bairro || '';
                document.getElementById('city').value = data.localidade || '';
                }
            } catch (error) {
                console.error('Erro ao buscar CEP');
            }
            }
        });
        }
    });
</script>
