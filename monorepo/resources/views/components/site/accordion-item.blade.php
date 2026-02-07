<div class="accordion-item">
    <h2 class="accordion-header">
        <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#{{ Str::slug($title) }}" aria-expanded="false" aria-controls="{{ Str::slug($title) }}">
            <strong>{{ $title }}</strong>
        </button>
    </h2>
    <div id="{{ Str::slug($title) }}" class="accordion-collapse collapse" data-bs-parent="#accordionExample">
        <div class="accordion-body">
            {!! $text !!}
        </div>
    </div>
</div>
