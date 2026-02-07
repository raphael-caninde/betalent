<?php

namespace App\Traits;

use Filament\Support\RawJs;

trait Masks
{
    public static function documents(): RawJs
    {
        return RawJs::make(<<<'JS'
                    $input.length < 15 ? '999.999.999-99' : '99.999.999/9999-99'
                JS);
    }
}
