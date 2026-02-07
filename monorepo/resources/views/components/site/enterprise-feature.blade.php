
<div class="container-icon">
    <i class="{{ $icon }} icon"></i>
    <div class="d-inline-block">
        <span class="text-label">{{ $label }}</span>
    </div>
</div>


<style>
    .container-icon {
        display: flex;
        gap: 15px;
    }

    .icon {
        color: #64666D;
        background-color: #D3D3D333;
        border-radius: 10px;
        padding: 0.44rem 0.44rem 0.56rem 0.44rem;
    }

    .text-label {
        color: #64666D;
        font-size: 1.125rem;
    }
</style>
