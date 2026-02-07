<x-site.template.app title="Corretor - Trilha" body-class="broker-panel-page">
  <main>
    <div class="banner">
    </div>

    <section class="container content pt-3 pt-md-5">
      <div class="d-flex align-items-end gap-4 mb-5" style="margin-top: -6.25rem;">
        <div id="profileImg" class="profile-img rounded-circle flex-shrink-0">
          @if($profileImageUrl)
            <img src="{{ $profileImageUrl }}"
                 style="width: 12.5rem; height: 12.5rem; object-fit: cover;"
                 class="rounded-circle">
          @endif
        </div>
        <div class="flex-grow-1">
          <div class="d-flex justify-content-between align-items-center">
            <h1 class="fs-5 mb-3">{{ $companyDisplayName }}</h1>
            <div class="d-flex gap-2">
              <button type="button" class="btn btn-outline-secondary btn-sm rounded-5" data-bs-toggle="modal" data-bs-target="#changePasswordModal">
                <i class="bi bi-key me-1"></i>
                Trocar Senha
              </button>
              <form action="{{ route('site.broker-logout') }}" method="POST" class="d-inline">
                @csrf
                <button type="submit" class="btn btn-outline-secondary btn-sm rounded-5">
                  <i class="bi bi-box-arrow-right me-1"></i>
                  Sair
                </button>
              </form>
            </div>
          </div>
          <div class="small">
            <input type="file" id="imgUpload" accept="image/*" style="display: none;">
            <label for="imgUpload" class="text-decoration-underline mb-1" style="cursor: pointer;">Trocar imagem</label>
            <p class="d-none d-md-block">*Essa é a imagem que aparecerá no seu perfil.<br />Para isso, escolha uma boa imagem e que tenha pelo menos 300x300px</p>
          </div>
        </div>
      </div>

      <nav>
        <ul class="nav nav-tabs gap-4" role="tablist">
          <li class="nav-item">
            <button class="nav-link active" data-section="agenciamentos" type="button" role="tab">
              Agenciamentos
            </button>
          </li>
          @if($isResponsible)
            <li class="nav-item">
              <button class="nav-link" data-section="corretores" type="button" role="tab">
                Meus corretores
              </button>
            </li>
          @endif
          <li class="nav-item">
            <button class="nav-link" data-section="ferramentas" type="button" role="tab">
              Ferramentas
            </button>
          </li>
        </ul>
      </nav>
    </section>

    <section class="btns-area">
      <div class="container py-3 py-md-5">
        <div id="agenciamentos-content" class="tab-content">
          @if($properties->count() > 0)
            <div class="table-responsive">
              <table class="table table-striped table-hover">
                <thead class="table-dark">
                  <tr>
                    <th>Empreendimento</th>
                    <th>Unidade</th>
                    <th>Status</th>
                    <th>Data</th>
                    @if($isResponsible)
                      <th>Cadastrado por</th>
                    @endif
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  @foreach($properties as $property)
                    <tr>
                      <td>
                        <strong>{{ $property->enterprise->name ?? 'N/A' }}</strong>
                        @if($property->address)
                          <br>
                          <small class="text-muted">
                            {{ $property->address->street }}
                            @if($property->address->number), {{ $property->address->number }}@endif
                            @if($property->address->neighborhood) - {{ $property->address->neighborhood }}@endif
                          </small>
                        @endif
                      </td>
                      <td>
                        <strong>{{ $property->name }}</strong>
                        @if($property->value)
                          <br>
                          <small class="text-primary">R$ {{ number_format($property->value, 2, ',', '.') }}</small>
                        @endif
                      </td>
                      <td>
                        @switch($property->status)
                          @case('pending')
                            <span class="badge bg-warning text-dark">Pendente</span>
                            @break
                          @case('active')
                            <span class="badge bg-success">Ativo</span>
                            @break
                          @case('sold')
                            <span class="badge bg-info">Vendido</span>
                            @break
                          @case('inactive')
                            <span class="badge bg-secondary">Inativo</span>
                            @break
                          @default
                            <span class="badge bg-light text-dark">{{ ucfirst($property->status) }}</span>
                        @endswitch
                      </td>
                      <td>
                        <small>{{ $property->created_at->format('d/m/Y') }}</small>
                      </td>
                      @if($isResponsible)
                        <td>
                        <small>{{ $property->broker->name ?? 'N/A' }}</small>
                        </td>
                      @endif
                      <td>
                        <div class="btn-group btn-group-sm" role="group">
                          <button type="button" class="btn btn-outline-primary btn-sm" title="Visualizar">
                            <i class="bi bi-eye"></i>
                          </button>
                          @if($property->status === 'pending')
                            <a href="{{ route('site.property-edit', $property->id) }}" class="btn btn-outline-warning btn-sm" title="Editar">
                              <i class="bi bi-pencil"></i>
                            </a>
                          @else
                            <button type="button" class="btn btn-outline-warning btn-sm" title="Editar" disabled>
                              <i class="bi bi-pencil"></i>
                            </button>
                          @endif
                          @if($property->status === 'pending')
                            <button type="button" class="btn btn-outline-danger btn-sm"
                                    data-bs-toggle="modal"
                                    data-bs-target="#deleteModal"
                                    data-property-id="{{ $property->id }}"
                                    data-property-name="{{ $property->name }}"
                                    title="Excluir">
                              <i class="bi bi-trash"></i>
                            </button>
                          @else
                            <button type="button" class="btn btn-outline-danger btn-sm" title="Excluir" disabled>
                              <i class="bi bi-trash"></i>
                            </button>
                          @endif
                        </div>
                      </td>
                    </tr>
                  @endforeach
                </tbody>
              </table>
            </div>
          @else
            <div class="alert alert-info text-center">
              <i class="bi bi-info-circle me-2"></i>
              Nenhum agenciamento encontrado.
              <a href="{{ route('site.property-create') }}" class="alert-link">Cadastre seu primeiro agenciamento</a>.
            </div>
          @endif
          <div class="d-flex justify-content-end mb-4">
            <a href="{{ route('site.property-create') }}" class="btn btn-custom-primary rounded-5 px-4 d-flex align-items-center" style="font-size: .875rem !important;">+ Cadastrar <br>novo imóvel</a>
          </div>
        </div>
        @if($isResponsible)
        <div id="corretores-content" class="tab-content d-none">
          @if($allBrokers->count() > 0)
            <div class="table-responsive">
              <table class="table table-striped table-hover">
                <thead class="table-dark">
                  <tr>
                    <th>Nome</th>
                    <th>E-mail</th>
                    <th>Telefone</th>
                    <th>CRECI</th>
                    <th>Tipo</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  @foreach($allBrokers as $broker)
                    <tr>
                      <td>
                        <strong>{{ $broker->name }}</strong>
                        @if($broker->id === $company->responsible_id)
                          <br>
                          <small class="text-primary">Responsável</small>
                        @endif
                      </td>
                      <td>{{ $broker->email ?? 'N/A' }}</td>
                      <td>{{ $broker->phone ?? 'N/A' }}</td>
                      <td>
                        @php
                          $captur = $broker->capturs->where('company_id', $company->id)->first();
                          $creci = $captur ? $captur->creci : null;
                        @endphp
                        {{ $creci ?? 'N/A' }}
                      </td>
                      <td>
                        @if($broker->id === $company->responsible_id)
                          <span class="badge bg-primary">Responsável</span>
                        @else
                          <span class="badge bg-secondary">Corretor</span>
                        @endif
                      </td>
                      <td>
                        <div class="btn-group btn-group-sm" role="group">
                          @if($broker->id !== $company->responsible_id)
                            <a href="{{ route('site.broker-edit', $broker->id) }}" class="btn btn-outline-warning btn-sm" title="Editar">
                              <i class="bi bi-pencil"></i>
                            </a>
                            <button type="button" class="btn btn-outline-danger btn-sm"
                                    data-bs-toggle="modal"
                                    data-bs-target="#deleteBrokerModal"
                                    data-broker-id="{{ $broker->id }}"
                                    data-broker-name="{{ $broker->name }}"
                                    title="Remover">
                              <i class="bi bi-trash"></i>
                            </button>
                          @endif
                        </div>
                      </td>
                    </tr>
                  @endforeach
                </tbody>
              </table>
            </div>
          @else
            <div class="alert alert-info text-center">
              <i class="bi bi-info-circle me-2"></i>
              Nenhum corretor encontrado.
              <a href="{{ route('site.broker-create') }}" class="alert-link">Cadastre seu primeiro corretor</a>.
            </div>
          @endif

          <div class="d-flex justify-content-end mb-4">
            <a href="{{ route('site.broker-create') }}" class="btn btn-custom-primary rounded-5 px-4 d-flex align-items-center" style="font-size: .875rem !important;">+ Cadastrar <br>novo corretor</a>
          </div>
        </div>
        @endif

        <div id="ferramentas-content" class="tab-content d-none" style="display: flex; justify-content: center; height: 3.5rem;">
          <a href="{{ route('simulator') }}" class="btn btn-danger rounded-5 px-4 me-3 d-flex align-items-center" style="font-size: .875rem !important;">Simulador</a>
          <a href="{{ route('site') }}" class="btn btn-danger rounded-5 px-4 d-flex align-items-center" style="font-size: .875rem !important;">Site</a>
        </div>
      </div>
    </section>

    <div class="modal fade" id="deleteModal" tabindex="-1" aria-labelledby="deleteModalLabel" aria-hidden="true">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="deleteModalLabel">Confirmar Exclusão</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <p class="delete-confirmation-text">Tem certeza que deseja excluir a propriedade <strong id="propertyName"></strong>?</p>
            <p class="text-danger"><small>Esta ação não pode ser desfeita.</small></p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
            <form id="deleteForm" method="POST" style="display: inline;">
              @csrf
              @method('DELETE')
              <button type="submit" class="btn btn-danger">Confirmar Exclusão</button>
            </form>
          </div>
        </div>
      </div>
    </div>

    @if($isResponsible)
    <div class="modal fade" id="deleteBrokerModal" tabindex="-1" aria-labelledby="deleteBrokerModalLabel" aria-hidden="true">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="deleteBrokerModalLabel">Confirmar Remoção</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <p class="delete-confirmation-text">Tem certeza que deseja remover o corretor <strong id="brokerName"></strong>?</p>
            <p class="text-danger"><small>Esta ação removerá o corretor da empresa.</small></p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
            <form id="deleteBrokerForm" method="POST" style="display: inline;">
              @csrf
              @method('DELETE')
              <button type="submit" class="btn btn-danger">Confirmar Remoção</button>
            </form>
          </div>
        </div>
      </div>
    </div>
    @endif

    <div class="modal fade" id="changePasswordModal" tabindex="-1" aria-labelledby="changePasswordModalLabel" aria-hidden="true">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="changePasswordModalLabel">Trocar Senha</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <form id="changePasswordForm" action="{{ route('site.change-password') }}" method="POST">
            @csrf
            <div class="modal-body">
              @if(session('password_error'))
                <div class="alert alert-danger alert-dismissible fade show" role="alert">
                  {{ session('password_error') }}
                  <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                </div>
              @endif

              @if(session('password_success'))
                <div class="alert alert-success alert-dismissible fade show" role="alert">
                  {{ session('password_success') }}
                  <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                </div>
              @endif

              <div class="mb-3">
                <label for="current_password" class="form-label">Senha Atual</label>
                <input type="password" class="form-control @error('current_password') is-invalid @enderror"
                  id="current_password" name="current_password" required>
                @error('current_password')
                  <div class="invalid-feedback">{{ $message }}</div>
                @enderror
              </div>

              <div class="mb-3">
                <label for="new_password" class="form-label">Nova Senha</label>
                <input type="password" class="form-control @error('new_password') is-invalid @enderror"
                  id="new_password" name="new_password" required>
                <small class="form-text text-muted">Mínimo de 8 caracteres</small>
                @error('new_password')
                  <div class="invalid-feedback">{{ $message }}</div>
                @enderror
              </div>

              <div class="mb-3">
                <label for="new_password_confirmation" class="form-label">Confirme a Nova Senha</label>
                <input type="password" class="form-control @error('new_password_confirmation') is-invalid @enderror"
                  id="new_password_confirmation" name="new_password_confirmation" required>
                @error('new_password_confirmation')
                  <div class="invalid-feedback">{{ $message }}</div>
                @enderror
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
              <button type="submit" class="btn btn-danger">Alterar Senha</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </main>
</x-site.template.app>

<style>
  .delete-confirmation-text {
    color: #5D5D5D
  }

  .broker-panel-page {
    background-color: #ffffff;
  }

  .broker-panel-page .banner {
    background-color: #E8E8E8;
    height: 17.5rem;
  }

  .broker-panel-page .content {
    color: #5D5D5D;
  }

  .broker-panel-page .profile-img {
    width: 12.5rem;
    height: 12.5rem;
    background-color: #D9D9D9;
  }

  .broker-panel-page .nav-tabs {
    border: none;
  }

  .broker-panel-page .nav-tabs .nav-link {
    color: #535353;
    border: none;
  }

  .broker-panel-page .nav-tabs .nav-link.active {
    color: #3D3B73;
    border-bottom: 6px solid #54468D;
  }

  .broker-panel-page .btns-area {
    background-color: #F7F7F7;
  }

  .broker-panel-page .btn-outline-secondary {
    border-color: #6c757d;
    color: #6c757d;
  }

  .broker-panel-page .btn-outline-secondary:hover {
    background-color: #6c757d;
    border-color: #6c757d;
    color: #fff;
  }

  .broker-panel-page .table {
    background-color: #fff;
    border-radius: 0.5rem;
    overflow: hidden;
    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  }

  .broker-panel-page .table th {
    background-color: #263058;
    color: #fff;
    border: none;
    font-weight: 600;
    font-size: 0.9rem;
  }

  .broker-panel-page .table td {
    vertical-align: middle;
    border-color: #e9ecef;
  }

  .broker-panel-page .badge {
    font-size: 0.75rem;
  }

  .broker-panel-page .alert-info {
    border-color: #54468D;
    background-color: #f8f9ff;
  }

  .broker-panel-page .btn-group-sm .btn {
    background: none !important;
    border: none !important;
    color: #263058 !important;
    padding: 0.25rem 0.5rem;
    font-size: 0.75rem;
    transition: none !important;
    box-shadow: none !important;
  }

  .broker-panel-page .btn-group-sm .btn:hover {
    cursor: pointer;
    background: none !important;
    border: none !important;
    color: #263058 !important;
    box-shadow: none !important;
    transform: none !important;
  }

  .broker-panel-page .btn-group-sm .btn:focus,
  .broker-panel-page .btn-group-sm .btn:active {
    background: none !important;
    border: none !important;
    color: #263058 !important;
    box-shadow: none !important;
    outline: none !important;
  }

  .broker-panel-page .btn-group-sm .btn:active:focus {
    box-shadow: none !important;
  }

  .broker-panel-page .btn-group-sm .btn:focus-visible {
    outline: none !important;
    box-shadow: none !important;
  }

  .broker-panel-page .btn-custom-primary {
    background-color: #6366F1 !important;
    border-color: #6366F1 !important;
    color: #ffffff !important;
  }
  .broker-panel-page .btn-custom-primary:hover,
  .broker-panel-page .btn-custom-primary:focus {
      background-color: #4F46E5 !important;
      border-color: #4F46E5 !important;
      color: #ffffff !important;
  }

  @media (max-width: 768px) {
    .broker-panel-page .profile-img {
      width: 8rem;
      height: 8rem;
    }

    .broker-panel-page .content {
      margin-top: -4rem !important;
    }

    .broker-panel-page .nav-tabs .nav-link {
      margin-right: 1rem;
      font-size: 0.9rem;
    }

    .broker-panel-page .d-flex.justify-content-between {
      flex-direction: column;
      align-items: flex-start !important;
    }

    .broker-panel-page .d-flex.justify-content-between form {
      margin-top: 0.5rem;
    }

    .broker-panel-page .table-responsive {
      font-size: 0.85rem;
    }

    .broker-panel-page .btn-group-sm .btn {
      padding: 0.2rem 0.4rem;
    }
  }
</style>

<script>
  const navBtns = document.querySelectorAll('[data-section]');
  const tabContents = document.querySelectorAll('.tab-content');

  document.getElementById('imgUpload').addEventListener('change', (e) => {
    const file = e.target.files[0];
    const profileImg = document.getElementById('profileImg');

    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        profileImg.innerHTML = `<img src="${e.target.result}" style="width: 12.5rem; height: 12.5rem; object-fit: cover;" class="rounded-circle">`;
      };
      reader.readAsDataURL(file);

      const formData = new FormData();
      formData.append('profile_image', file);
      formData.append('_token', '{{ csrf_token() }}');

      fetch('{{ route("site.broker-dashboard.store") }}', {
        method: 'POST',
        body: formData,
        headers: {
          'X-Requested-With': 'XMLHttpRequest'
        }
      })
      .then(response => response.json())
      .then(data => {
        if (data.success) {
          console.log('Imagem enviada com sucesso!');
        }
      })
      .catch(error => {
        console.error('Erro ao enviar imagem:', error);
      });
    }
  });

  const deleteModal = document.getElementById('deleteModal');
  if (deleteModal) {
    deleteModal.addEventListener('show.bs.modal', function (event) {
      const button = event.relatedTarget;
      const propertyId = button.getAttribute('data-property-id');
      const propertyName = button.getAttribute('data-property-name');

      const modalTitle = deleteModal.querySelector('#propertyName');
      const deleteForm = deleteModal.querySelector('#deleteForm');

      modalTitle.textContent = propertyName;
      deleteForm.action = `/parceiro/deletar-agenciamento/${propertyId}`;
    });
  }

  const deleteBrokerModal = document.getElementById('deleteBrokerModal');
  if (deleteBrokerModal) {
    deleteBrokerModal.addEventListener('show.bs.modal', function (event) {
      const button = event.relatedTarget;
      const brokerId = button.getAttribute('data-broker-id');
      const brokerName = button.getAttribute('data-broker-name');

      const modalTitle = deleteBrokerModal.querySelector('#brokerName');
      const deleteBrokerForm = deleteBrokerModal.querySelector('#deleteBrokerForm');

      modalTitle.textContent = brokerName;
      deleteBrokerForm.action = `/parceiro/remover-parceiro/${brokerId}`;
    });
  }

  navBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      navBtns.forEach(btn => btn.classList.remove('active'));

      e.target.classList.add('active');

      tabContents.forEach(content => content.classList.add('d-none'));

      const section = e.target.getAttribute('data-section');
      document.getElementById(`${section}-content`).classList.remove('d-none');
    });
  });
</script>