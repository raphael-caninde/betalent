<x-site.template.app title="Editar agenciamento - Trilha" body-class="property-create">
  <main class="container p-3 p-md-5" style="padding-top: 5rem; padding-bottom: 7.5rem;">
      <h1 class="fs-3 mb-4">Editar agenciamento</h1>

      @if ($errors->any())
      <div class="alert alert-danger">
          <ul class="mb-0">
          @foreach ($errors->all() as $error)
              <li>{{ $error }}</li>
          @endforeach
          </ul>
      </div>
      @endif

      <form id="propertyForm" class="needs-validation" method="POST" action="{{ route('site.property-update', $property->id) }}" enctype="multipart/form-data">
      @csrf
      @method('POST')

      <div class="row mb-4">
        <div class="col-12">
          <h3 class="text-primary fs-5 mb-3">Vendedor</h3>
        </div>

        <div class="col-md-6 mb-3">
          <label for="seller_name" class="form-label">Nome*</label>
          <input type="text" class="form-control" id="seller_name" name="seller_name"
                 value="{{ old('seller_name', $property->seller->name ?? '') }}" required>
        </div>
        <div class="col-md-6 mb-3">
          <label for="seller_phone" class="form-label">Telefone*</label>
          <input type="tel" class="form-control" id="seller_phone" name="seller_phone" maxlength="15"
                 value="{{ old('seller_phone', $property->seller->phone ?? '') }}" required>
        </div>

        <div class="col-md-6 mb-3">
          <label for="seller_email" class="form-label">E-mail*</label>
          <input type="email" class="form-control" id="seller_email" name="seller_email"
                 value="{{ old('seller_email', $property->seller->email ?? '') }}" required>
        </div>
        <div class="col-md-6 mb-3">
          <label for="seller_cpf" class="form-label">CPF*</label>
          <input type="text" class="form-control" id="seller_cpf" name="seller_cpf" maxlength="14"
                 value="{{ old('seller_cpf', $property->seller->cpf ?? '') }}" required>
        </div>

        <div class="col-md-6 mb-3">
          <label for="seller_marital_status" class="form-label">Estado Civil</label>
          <select class="form-select" id="seller_marital_status" name="seller_marital_status">
            <option value="">Selecione uma opção</option>
            @php
              $maritalStatus = optional($property->seller)->marital_status;
              $currentStatus = $maritalStatus instanceof \BackedEnum ? $maritalStatus->value : $maritalStatus;
              $currentStatus = old('seller_marital_status', $currentStatus);
            @endphp
            <option value="married" {{ $currentStatus == 'married' ? 'selected' : '' }}>Casado</option>
            <option value="single" {{ $currentStatus == 'single' ? 'selected' : '' }}>Solteiro</option>
            <option value="stable union" {{ $currentStatus == 'stable union' ? 'selected' : '' }}>União Estável</option>
            <option value="divorced" {{ $currentStatus == 'divorced' ? 'selected' : '' }}>Divorciado</option>
          </select>
        </div>
        <div class="col-md-6 mb-3">
          <label for="seller_profession" class="form-label">Profissão*</label>
          <input type="text" class="form-control" id="seller_profession" name="seller_profession"
                 value="{{ old('seller_profession', $property->seller->profession ?? '') }}" required>
        </div>

        <div class="row mb-4">
          <div class="col-12">
            <h3 class="text-primary fs-5 mb-3">Endereço do Vendedor</h3>
          </div>

          <div class="col-md-12 mb-3">
            <div class="d-flex justify-content-between align-items-center">
              <label class="form-label mb-0">Endereço Completo*</label>
            </div>
            <div class="input-group mt-2">
              @php
                $sellerAddress = '';
                if ($property->seller && $property->seller->address) {
                  $addr = $property->seller->address;
                  $sellerAddress = $addr->street;
                  if ($addr->number) $sellerAddress .= ', ' . $addr->number;
                  if ($addr->complement) $sellerAddress .= ' - ' . $addr->complement;
                  if ($addr->neighborhood) $sellerAddress .= ' - ' . $addr->neighborhood;
                  if ($addr->zip_code) $sellerAddress .= ' [' . $addr->zip_code . ']';
                }
              @endphp
              <input type="text" class="form-control" name="seller_address_full" id="seller_address_full"
                     placeholder="Clique no + para adicionar o endereço" readonly required
                     style="background-color: #F3F3F3;"
                     value="{{ old('seller_address_full', $sellerAddress) }}">
              <button type="button" class="address-btn btn" id="seller-address-modal-btn"
                      data-bs-toggle="modal" data-bs-target="#addressModal" data-address-type="seller">
                <img src="{{ Vite::asset('resources/icons/plus.svg') }}" width="14" height="14">
              </button>
            </div>
            <small class="text-muted">Clique no botão + para adicionar o endereço</small>
          </div>

          <input type="hidden" name="seller_city_id" id="seller_city_id"
                 value="{{ old('seller_city_id', $property->seller->address->city_id ?? 1) }}">
        </div>

        <div class="col-md-6 mb-3">
          <label for="seller_pix" class="form-label">Chave Pix*</label>
          <input type="text" class="form-control" id="seller_pix" name="seller_pix"
                 value="{{ old('seller_pix', $property->seller->bankAccount->pix ?? '') }}" required>
        </div>
        <div class="col-md-6 mb-3">
          <label for="seller_pix_type" class="form-label">Tipo da Chave Pix*</label>
          <select class="form-select" id="seller_pix_type" name="seller_pix_type" required>
            <option value="">Selecione uma opção</option>
            <option value="cpf" {{ old('seller_pix_type', strtolower($property->seller->bankAccount->pix_type ?? '')) == 'cpf' ? 'selected' : '' }}>CPF</option>
            <option value="email" {{ old('seller_pix_type', strtolower($property->seller->bankAccount->pix_type ?? '')) == 'email' ? 'selected' : '' }}>Email</option>
            <option value="phone" {{ old('seller_pix_type', strtolower($property->seller->bankAccount->pix_type ?? '')) == 'phone' ? 'selected' : '' }}>Telefone</option>
          </select>
        </div>
        <div class="col-md-6 mb-3">
          <label for="seller_account_number" class="form-label">Nº da Conta*</label>
          <input type="text" class="form-control" id="seller_account_number" name="seller_account_number"
                 value="{{ old('seller_account_number', $property->seller->bankAccount->account_number ?? '') }}" required>
        </div>
        <div class="col-md-6 mb-3">
          <label for="seller_branch_number" class="form-label">Agência*</label>
          <input type="text" class="form-control" id="seller_branch_number" name="seller_branch_number"
                 value="{{ old('seller_branch_number', $property->seller->bankAccount->branch_number ?? '') }}" required>
        </div>
      </div>

      <div class="row mb-4">
          <div class="col-12">
          <h3 class="text-primary fs-5 mb-3">Imóvel</h3>
          </div>
      </div>

      <div class="row mb-3">
          <div class="col-md-6 mb-3">
          <label for="enterprise_id" class="form-label">Empreendimento*</label>
          <select class="form-select" id="enterprise_id" name="enterprise_id" required>
              <option value="">Selecione uma opção</option>
              @foreach($enterprises as $enterprise)
              <option value="{{ $enterprise->id }}" {{ old('enterprise_id', $property->enterprise_id) == $enterprise->id ? 'selected' : '' }}>
                  {{ $enterprise->name }}
              </option>
              @endforeach
          </select>
          </div>
          <div class="col-md-6 mb-3">
          <div class="d-flex justify-content-between">
              <label for="name" class="form-label">Unidade*</label>
          </div>
          <input type="text" class="form-control" id="name" name="name" value="{{ old('name', $property->name) }}" required>
          </div>
      </div>

      <div class="row mb-3" id="address-section" style="{{ old('enterprise_id', $property->enterprise_id) && isset($enterprisesData[old('enterprise_id', $property->enterprise_id)]) && ($enterprisesData[old('enterprise_id', $property->enterprise_id)]['name'] === 'Avulsos' || $enterprisesData[old('enterprise_id', $property->enterprise_id)]['address']) ? 'display: block;' : 'display: none;' }}">
          <div class="col-md-6 mb-4">
          <div class="d-flex justify-content-between align-items-center">
              <label class="form-label mb-0">Endereço</label>
          </div>
          <div class="input-group mt-2">
              <input type="text" class="form-control" name="property_address" id="property_address"
                      placeholder="Selecione um endereço"
                      value="{{ old('property_address', $property->address ? $property->address->street . ($property->address->number ? ', ' . $property->address->number : '') . ($property->address->neighborhood ? ' - ' . $property->address->neighborhood : '') . ($property->address->zip_code ? ' [' . $property->address->zip_code . ']' : '') : '') }}">
              <button type="button" class="address-btn btn" id="address-modal-btn" data-bs-toggle="modal" data-bs-target="#addressModal"
                      style="{{ old('enterprise_id', $property->enterprise_id) && isset($enterprisesData[old('enterprise_id', $property->enterprise_id)]) && $enterprisesData[old('enterprise_id', $property->enterprise_id)]['name'] === 'Avulsos' ? 'display: block;' : 'display: none;' }}">
              <img src="{{ Vite::asset('resources/icons/plus.svg') }}" width="14" height="14">
              </button>
          </div>
          </div>
      </div>

      <div class="row mb-3">
        <div class="col-md-6 mb-3">
          <label for="value" class="form-label test">Valor do imóvel*</label>
          <div class="input-group">
            <span class="input-group-money">R$</span>
            <input type="text" class="form-control property-simulator-1" id="value" name="value"
              placeholder="0,00" value="{{ old('value', number_format($property->value, 2, ',', '.')) }}" required>
          </div>
        </div>
        <div class="col-md-6 mb-3">
          <label for="adjusted_value" class="form-label">Valor Reajustado</label>
          <div class="input-group">
            <span class="input-group-money">R$</span>
            <input type="text" class="form-control" id="adjusted_value" placeholder="0,00" readonly>
          </div>
          <small class="text-muted">Valor projetado após 24 meses com ajuste mensal de 0,42%</small>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col-md-6 mb-3">
          <div class="d-flex justify-content-between">
            <label for="square_meter" class="form-label">Metros Quadrados*</label>
          </div>
          @php
            $squareMeterValue = $property->square_meter * 100;

            $displayValue = json_encode($squareMeterValue);

            $displayValue = trim($displayValue, '"');
          @endphp
          <input type="text" class="form-control" id="square_meter" name="square_meter" value="{{ old('square_meter', $displayValue) }}" required>
        </div>
        <div class="col-md-6 mb-3">
          <label for="solar_position" class="form-label">Posição Solar*</label>
          <select class="form-select" id="solar_position" name="solar_position" required>
            <option value="">Selecione uma opção</option>
            <option value="norte">Norte (Sol da manhã e tarde)</option>
            <option value="leste">Leste (Sol da manhã)</option>
            <option value="oeste">Oeste (Sol da tarde)</option>
            <option value="sul">Sul (Pouco Sol)</option>
          </select>
        </div>
      </div>

      <div class="row mb-3">
          <div class="col-md-3 mb-3">
          <label for="floor" class="form-label">Andar*</label>
          <input type="number" class="form-control" id="floor" name="floor" min="1"
                  value="{{ old('floor', $property->floor) }}">
          </div>
          <div class="col-md-3 mb-3">
          <label for="grill" class="form-label">Churrasqueira*</label>
          <input type="number" class="form-control" id="grill" name="grill" min="0"
                  value="{{ old('grill', $property->grill) }}">
          </div>
          <div class="col-md-3 mb-3">
          <label for="balcony" class="form-label">Sacada*</label>
          <input type="number" class="form-control" id="balcony" name="balcony" min="0"
                  value="{{ old('balcony', $property->balcony) }}">
          </div>
          <div class="col-md-3 mb-3">
          <label for="parking_number" class="form-label">Nº de Vagas*</label>
          <input type="number" class="form-control" id="parking_number" name="parking_number" min="0"
                  value="{{ old('parking_number', $property->parking_number) }}">
          </div>
      </div>

      <div class="row mb-3">
          <div class="col-md-3 mb-3">
          <label for="bedroom_number" class="form-label">Nº de Quartos*</label>
          <input type="number" class="form-control" id="bedroom_number" name="bedroom_number" min="0"
                  value="{{ old('bedroom_number', $property->bedroom_number) }}">
          </div>
          <div class="col-md-3 mb-3">
          <label for="bathroom_number" class="form-label">Nº de Banheiros*</label>
          <input type="number" class="form-control" id="bathroom_number" name="bathroom_number" min="0"
                  value="{{ old('bathroom_number', $property->bathroom_number) }}">
          </div>
          <div class="col-md-3 mb-3">
          <label for="suites_number" class="form-label">Nº de Suites*</label>
          <input type="number" class="form-control" id="suites_number" name="suites_number" min="0"
                  value="{{ old('suites_number', $property->suites_number) }}">
          </div>
      </div>

      <div class="row mb-4 mt-5">
        <div class="col-12">
          <h3 class="fs-5 mb-3 text-primary">Documentos</h3>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col-12 mb-3">
          <label for="registration_documents" class="form-label">Matrícula</label>

          @if($property->getMedia('registration')->count() > 0)
            <div class="mb-3">
              <p class="text-muted small mb-2">Arquivos atuais:</p>
              <div class="d-flex flex-wrap gap-2">
                @foreach($property->getMedia('registration') as $media)
                  <div class="media-item d-flex align-items-center bg-light rounded p-2">
                    <a href="{{ $media->getUrl() }}" target="_blank" class="text-decoration-none text-dark me-2">
                      <i class="bi bi-file-earmark-pdf"></i> {{ Str::limit($media->file_name, 30) }}
                    </a>
                    <button type="button" class="btn btn-sm btn-danger btn-delete-media" data-media-id="{{ $media->id }}" data-property-id="{{ $property->id }}" title="Remover arquivo">
                      <i class="bi bi-trash"></i>
                    </button>
                  </div>
                @endforeach
              </div>
            </div>
          @endif
          <input type="file" class="form-control" id="registration_documents" name="registration_documents[]" multiple accept=".pdf,.jpg,.jpeg,.png">
          <small class="text-muted">Formatos: PDF, JPG, PNG. Tamanho máximo: 10MB por arquivo</small>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col-12 mb-3">
          <label for="negative_documents" class="form-label">Negativa de condomínio, sanep e IPTU</label>

          @if($property->getMedia('docs')->count() > 0)
            <div class="mb-3">
              <p class="text-muted small mb-2">Arquivos atuais:</p>
              <div class="d-flex flex-wrap gap-2">
                @foreach($property->getMedia('docs') as $media)
                  <div class="media-item d-flex align-items-center bg-light rounded p-2">
                    <a href="{{ $media->getUrl() }}" target="_blank" class="text-decoration-none text-dark me-2">
                      <i class="bi bi-file-earmark-pdf"></i> {{ Str::limit($media->file_name, 30) }}
                    </a>
                    <button type="button" class="btn btn-sm btn-danger btn-delete-media" data-media-id="{{ $media->id }}" data-property-id="{{ $property->id }}" title="Remover arquivo">
                      <i class="bi bi-trash"></i>
                    </button>
                  </div>
                @endforeach
              </div>
            </div>
          @endif
          <input type="file" class="form-control" id="negative_documents" name="negative_documents[]" multiple accept=".pdf,.jpg,.jpeg,.png">
          <small class="text-muted">Formatos: PDF, JPG, PNG. Tamanho máximo: 10MB por arquivo</small>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col-12 mb-3">
          <label for="other_documents" class="form-label">Outros documentos</label>

          @if($property->getMedia('other_docs')->count() > 0)
            <div class="mb-3">
              <p class="text-muted small mb-2">Arquivos atuais:</p>
              <div class="d-flex flex-wrap gap-2">
                @foreach($property->getMedia('other_docs') as $media)
                  <div class="media-item d-flex align-items-center bg-light rounded p-2">
                    <a href="{{ $media->getUrl() }}" target="_blank" class="text-decoration-none text-dark me-2">
                      <i class="bi bi-file-earmark-pdf"></i> {{ Str::limit($media->file_name, 30) }}
                    </a>
                    <button type="button" class="btn btn-sm btn-danger btn-delete-media" data-media-id="{{ $media->id }}" data-property-id="{{ $property->id }}" title="Remover arquivo">
                      <i class="bi bi-trash"></i>
                    </button>
                  </div>
                @endforeach
              </div>
            </div>
          @endif

          <input type="file" class="form-control" id="other_documents" name="other_documents[]" multiple accept=".pdf,.jpg,.jpeg,.png">
          <small class="text-muted">Formatos: PDF, JPG, PNG. Tamanho máximo: 10MB por arquivo</small>
        </div>
      </div>

      <div class="row mb-4 mt-5">
        <div class="col-12">
          <h3 class="fs-5 mb-3 text-primary">Da página do imóvel</h3>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col-12 mb-3">
          <label for="description" class="form-label">Descrição</label>
          <textarea class="form-control" id="description" name="description" rows="6" style="resize: none;">{{ old('description', $property->description) }}</textarea>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col-12 mb-3">
          <label for="photos" class="form-label">Fotos</label>

          @if($property->getMedia('image')->count() > 0)
            <div class="mb-3">
              <p class="text-muted small mb-2">Fotos atuais:</p>
              <div class="d-flex flex-wrap gap-2">
                @foreach($property->getMedia('image') as $media)
                  <div class="media-item position-relative" style="width: 150px; height: 150px;">
                    <img src="{{ $media->getUrl() }}" class="img-thumbnail w-100 h-100 object-fit-cover" alt="{{ $media->name }}">
                    <button type="button" class="btn btn-sm btn-danger btn-delete-media position-absolute top-0 end-0 m-1" data-media-id="{{ $media->id }}" data-property-id="{{ $property->id }}" title="Remover foto">
                      <i class="bi bi-trash"></i>
                    </button>
                  </div>
                @endforeach
              </div>
            </div>
          @endif

          <input type="file" class="form-control" id="photos" name="photos[]" multiple accept="image/*">
          <small class="text-muted">Formatos: JPG, PNG. Tamanho máximo: 10MB por arquivo</small>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col-12 mb-3">
          <label for="videos" class="form-label">Vídeos</label>

          @if($property->getMedia('property_video')->count() > 0)
            <div class="mb-3">
              <p class="text-muted small mb-2">Vídeos atuais:</p>
              <div class="d-flex flex-wrap gap-2">
                @foreach($property->getMedia('property_video') as $media)
                  <div class="media-item d-flex align-items-center bg-light rounded p-2">
                    <a href="{{ $media->getUrl() }}" target="_blank" class="text-decoration-none text-dark me-2">
                      <i class="bi bi-camera-video"></i> {{ Str::limit($media->file_name, 30) }}
                    </a>
                    <button type="button" class="btn btn-sm btn-danger btn-delete-media" data-media-id="{{ $media->id }}" data-property-id="{{ $property->id }}" title="Remover vídeo">
                      <i class="bi bi-trash"></i>
                    </button>
                  </div>
                @endforeach
              </div>
            </div>
          @endif

          <input type="file" class="form-control" id="videos" name="videos[]" multiple accept="video/mp4,video/quicktime,video/x-msvideo,video/webm">
          <small class="text-muted">Formatos: MP4, MOV, AVI, WEBM. Tamanho máximo: 100MB por arquivo</small>
        </div>
      </div>

      <div class="row mt-5">
          <div class="col-12 d-flex justify-content-end gap-3">
          <a href="{{ route('site.broker-panel') }}" class="btn btn-outline-secondary rounded-5 px-4">
              Cancelar
          </a>
          <button type="submit" class="btn btn-danger rounded-5 px-5" onclick="submitAndRedirect(event)">
              Atualizar
          </button>
          </div>
      </div>
      </form>
  </main>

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
    .property-create .media-item {
      transition: all 0.2s ease;
    }

    .property-create .media-item:hover {
      background-color: #e9ecef !important;
    }

    .property-create .btn-delete-media {
      font-size: 0.75rem;
      padding: 0.25rem 0.5rem;
    }

    .property-create input[type="file"].form-control {
      padding: .5rem 1rem;
      border: 2px dashed #dee2e6;
      background-color: #f8f9fa;
      cursor: pointer;
    }

    .property-create input[type="file"].form-control:hover {
      border-color: #3D3B73;
      background-color: #ffffff;
    }

    .property-create .text-muted {
      font-size: 0.75rem;
      margin-top: 0.25rem;
      display: block;
    }

    .property-create .object-fit-cover {
      object-fit: cover;
    }

    .property-create {
      background-color: #ffffff;
    }

    .property-create h1 {
      color: #5D5D5D;
    }

    .property-create .text-primary {
      color: #3D3B73 !important;
    }

    .property-create .form-label {
      color: #5D5D5D !important;
      font-weight: 500;
    }

    .property-create .form-control,
    .property-create .form-select {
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

    .property-create .address-btn {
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

    .property-create textarea.form-control {
      border-radius: 1.5rem;
    }

    .property-create .input-group-money {
      color: #5d5d5d;
      background-color: #F3F3F3;
      border-radius: 3.125rem 0 0 3.125rem;
      padding: .75rem 1rem;
      font-size: .875rem;
    }

    .property-create .form-control[readonly] {
      background-color: #e9ecef !important;
      cursor: not-allowed;
    }
</style>

<script>
  const enterprisesData = @json($enterprisesData);

  document.addEventListener('DOMContentLoaded', () => {
    const formatCurrency = (value) => {
      if (!value || value == 0) return '0,00';

      let numericValue;

      if (typeof value === 'string') {
        let cleanValue = value.replace(/[^\d,.-]/g, '');

        if (cleanValue.includes(',')) {
          cleanValue = cleanValue.replace(/\./g, '').replace(',', '.');
        }

        numericValue = parseFloat(cleanValue) || 0;
      } else {
        numericValue = parseFloat(value) || 0;

        if (numericValue > 999999) {
          numericValue = numericValue / 100;
        }
      }

      return new Intl.NumberFormat('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(numericValue);
    };

    const convertToCents = (currencyString) => {
      if (!currencyString) return 0;

      let cleanValue = currencyString.toString().replace(/[^\d,.-]/g, '');

      if (cleanValue.includes(',')) {
        cleanValue = cleanValue.replace(/\./g, '').replace(',', '.');
      }

      const numericValue = parseFloat(cleanValue) || 0;
      return Math.round(numericValue * 100);
    };

    const applyRealTimeFormatting = (inputId) => {
      const input = document.getElementById(inputId);
      if (!input) return;

      if (input.value) {
        const formatted = formatCurrency(input.value);
        input.value = formatted;
      }

      input.addEventListener('input', (e) => {
        let value = e.target.value;
        value = value.replace(/[^\d,.-]/g, '');

        if (!value) {
          e.target.value = '';
          return;
        }

        const formatted = formatCurrency(value);
        e.target.value = formatted;
      });

      input.addEventListener('blur', (e) => {
        if (e.target.value) {
          const formatted = formatCurrency(e.target.value);
          e.target.value = formatted;
        }
      });
    };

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

    const calculateAdjustedValue = (propertyValue) => {
      const monthlyAdjustment = 0.0042;
      const installments = 24;

      const numericValue = propertyValue.replace(/\D/g, '');
      const value = parseFloat(numericValue) / 100;

      if (!value || value <= 0) {
        document.getElementById('adjusted_value').value = '';
        return;
      }

      const adjustedValue = value * Math.pow(1 + monthlyAdjustment, installments);
      const formatted = formatCurrency(adjustedValue);

      document.getElementById('adjusted_value').value = formatted;
    };

    const debouncedCalculate = debounce((value) => {
      calculateAdjustedValue(value);
    }, 500);

    const valueInput = document.getElementById('value');
    if (valueInput) {
      if (valueInput.value) {
        const formatted = formatCurrency(valueInput.value);
        valueInput.value = formatted;

        setTimeout(() => {
          if (valueInput.value && valueInput.value !== '0,00') {
            calculateAdjustedValue(valueInput.value);
          }
        }, 100);
      }

      valueInput.addEventListener('input', (e) => {
        let value = e.target.value;
        value = value.replace(/[^\d,.-]/g, '');

        if (!value) {
          e.target.value = '';
          document.getElementById('adjusted_value').value = '';
          return;
        }

        const formatted = formatCurrency(value);
        e.target.value = formatted;

        debouncedCalculate(formatted);
      });

      valueInput.addEventListener('blur', (e) => {
        if (e.target.value) {
          const formatted = formatCurrency(e.target.value);
          e.target.value = formatted;
          calculateAdjustedValue(formatted);
        }
      });
    }

    const squareMeterInput = document.getElementById('square_meter');
    if (squareMeterInput) {
      squareMeterInput.addEventListener('input', (e) => {
        let value = e.target.value;
        value = value.replace(/[^\d,.]/g, '');
        e.target.value = value;
      });

      squareMeterInput.addEventListener('keypress', (e) => {
        const char = String.fromCharCode(e.which);
        if (!/[0-9.,]/.test(char)) {
          e.preventDefault();
        }
      });
    }

    applyRealTimeFormatting('projected_value');

    const sellerCpfInput = document.getElementById('seller_cpf');
    if (sellerCpfInput) {
      sellerCpfInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 11) value = value.slice(0, 11);

        value = value.replace(/(\d{3})(\d)/, '$1.$2');
        value = value.replace(/(\d{3})(\d)/, '$1.$2');
        value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');

        e.target.value = value;
      });
    }

    const sellerPhoneInput = document.getElementById('seller_phone');
    if (sellerPhoneInput) {
      sellerPhoneInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 11) value = value.slice(0, 11);

        if (value.length <= 10) {
          value = value.replace(/(\d{2})(\d)/, '($1) $2');
          value = value.replace(/(\d{4})(\d)/, '$1-$2');
        } else {
          value = value.replace(/(\d{2})(\d)/, '($1) $2');
          value = value.replace(/(\d{5})(\d)/, '$1-$2');
        }

        e.target.value = value;
      });
    }

    const addressModal = document.getElementById('addressModal');
    let currentAddressType = null;

    if (addressModal) {
      addressModal.addEventListener('show.bs.modal', function (event) {
        const button = event.relatedTarget;
        currentAddressType = button.getAttribute('data-address-type') || 'property';

        const modalTitle = document.getElementById('addressModalLabel');
        if (currentAddressType === 'seller') {
          modalTitle.textContent = 'Cadastrar Endereço do Vendedor';
        } else {
          modalTitle.textContent = 'Cadastrar Endereço do Imóvel';
        }

        clearAddressModal();
      });
    }

    let selectedEnterpriseAddress = null;

    document.getElementById('enterprise_id').addEventListener('change', (e) => {
      const addressSection = document.getElementById('address-section');
      const propertyAddressInput = document.getElementById('property_address');
      const addressModalBtn = document.getElementById('address-modal-btn');

      if (!addressSection) return;

      const enterpriseId = e.target.value;

      addressSection.style.display = 'none';
      propertyAddressInput.value = '';
      propertyAddressInput.readOnly = false;
      propertyAddressInput.style.backgroundColor = '#F3F3F3';
      addressModalBtn.style.display = 'none';
      selectedEnterpriseAddress = null;

      if (enterpriseId && enterprisesData[enterpriseId]) {
        const enterprise = enterprisesData[enterpriseId];

        if (enterprise.name.toLowerCase() === 'avulsos') {
          addressSection.style.display = 'block';
          propertyAddressInput.placeholder = 'Selecione um endereço';
          propertyAddressInput.readOnly = false;
          addressModalBtn.style.display = 'block';
        } else {
          selectedEnterpriseAddress = enterprise.address;

          if (enterprise.address) {
            addressSection.style.display = 'block';
            propertyAddressInput.value = enterprise.address.full_address;
            propertyAddressInput.readOnly = true;
            propertyAddressInput.style.backgroundColor = '#e9ecef';
            propertyAddressInput.placeholder = '';
            addressModalBtn.style.display = 'none';
          }
        }
      }
    });

    function clearAddressModal() {
      document.getElementById('modal_cep').value = '';
      document.getElementById('modal_city').value = '';
      document.getElementById('modal_street').value = '';
      document.getElementById('modal_neighborhood').value = '';
      document.getElementById('modal_number').value = '';
      document.getElementById('modal_complement').value = '';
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

        if (currentAddressType === 'seller') {
          const sellerAddressInput = document.getElementById('seller_address_full');
          if (sellerAddressInput) {
            sellerAddressInput.value = fullAddress;
          }
        } else {
          const propertyAddressInput = document.getElementById('property_address');
          if (propertyAddressInput) {
            propertyAddressInput.value = fullAddress;
          }
        }

        const modal = bootstrap.Modal.getInstance(document.getElementById('addressModal'));
        modal.hide();
      } else {
        addressForm.reportValidity();
      }
    });

    const form = document.getElementById('propertyForm');
    form.addEventListener('submit', function(e) {
      e.preventDefault();

      const valueInput = document.getElementById('value');
      const projectedValueInput = document.getElementById('projected_value');

      let valueInCents = 0;
      let projectedValueInCents = 0;

      if (valueInput && valueInput.value) {
        valueInCents = convertToCents(valueInput.value);
        let hiddenValueInput = document.getElementById('hidden_value');
        if (!hiddenValueInput) {
          hiddenValueInput = document.createElement('input');
          hiddenValueInput.type = 'hidden';
          hiddenValueInput.id = 'hidden_value';
          hiddenValueInput.name = 'value';
          form.appendChild(hiddenValueInput);
        }
        hiddenValueInput.value = valueInCents;
        valueInput.name = '';
      }

      if (projectedValueInput && projectedValueInput.value) {
        projectedValueInCents = convertToCents(projectedValueInput.value);
        let hiddenProjectedValueInput = document.getElementById('hidden_projected_value');
        if (!hiddenProjectedValueInput) {
          hiddenProjectedValueInput = document.createElement('input');
          hiddenProjectedValueInput.type = 'hidden';
          hiddenProjectedValueInput.id = 'hidden_projected_value';
          hiddenProjectedValueInput.name = 'projected_value';
          form.appendChild(hiddenProjectedValueInput);
        }
        hiddenProjectedValueInput.value = projectedValueInCents;
        projectedValueInput.name = '';
      }

      if (form.checkValidity()) {
        form.submit();
      } else {
        form.reportValidity();

        if (valueInput) valueInput.name = 'value';
        if (projectedValueInput) projectedValueInput.name = 'projected_value';
      }
    });

    document.querySelectorAll('.btn-delete-media').forEach(button => {
      button.addEventListener('click', async function() {
        if (!confirm('Tem certeza que deseja remover este arquivo?')) {
          return;
        }

        const mediaId = this.getAttribute('data-media-id');
        const propertyId = this.getAttribute('data-property-id');
        const mediaItem = this.closest('.media-item');

        try {
          const response = await fetch(`/parceiro/deletar-media/${propertyId}/${mediaId}`, {
            method: 'DELETE',
            headers: {
              'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
              'Accept': 'application/json',
              'Content-Type': 'application/json'
            }
          });

          const data = await response.json();

          if (data.success) {
            mediaItem.style.opacity = '0';
            mediaItem.style.transition = 'opacity 0.3s ease';

            setTimeout(() => {
              mediaItem.remove();

              const container = mediaItem.closest('.col-12');
              const remainingItems = container.querySelectorAll('.media-item').length;

              if (remainingItems === 0) {
                const fileInfo = container.querySelector('.mb-3:first-child');
                if (fileInfo) fileInfo.remove();
              }
            }, 300);
          } else {
            alert('Erro ao remover arquivo: ' + (data.message || 'Erro desconhecido'));
          }
        } catch (error) {
          console.error('Erro:', error);
          alert('Erro ao remover arquivo. Tente novamente.');
        }
      });
    });
  });

  const submitAndRedirect = (event) => {
  }
</script>
