@props(['width' => '140', 'height' => 'auto', 'color' => 'currentColor', 'class' => ''])

<svg width="{{ $width }}" height="{{ $height }}" viewBox="0 0 152 32" fill="none" xmlns="http://www.w3.org/2000/svg" {{ $attributes->merge(['class' => $class]) }}>
    <path d="M9.28904 5.25714H0V0H24.6226V5.25714H15.3336V32H9.28904V5.25714Z" fill="{{ $color }}"/>
    <path d="M52.6224 21.3943V32H46.5778V22.8114L43.9111 19.7486H34.2221V32H28.1775V0H47.689L52.4446 4.93714V14.6286L49.4223 17.7829L52.6224 21.3943ZM34.2221 14.6286H44.9334L46.4889 13.0286V6.81143L44.9334 5.21143H34.2221V14.6286Z" fill="{{ $color }}"/>
    <path d="M58.3916 0H64.4361V32H58.3916V0Z" fill="{{ $color }}"/>
    <path d="M70.4525 0H76.4971V26.7429H92.0529V32H70.4525V0Z" fill="{{ $color }}"/>
    <path d="M95.3661 0H101.411V13.3943H114.566V0H120.611V32H114.566V18.6971H101.411V32H95.3661V0Z" fill="{{ $color }}"/>
    <path d="M135.111 0H140.622L152 32H145.867L143.333 24.9143H132.4L129.866 32H123.733L135.111 0ZM142 19.7943L137.866 7.63428H137.778L133.777 19.7943H142Z" fill="{{ $color }}"/>
</svg>