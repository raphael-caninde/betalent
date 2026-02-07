<?php

namespace App\Enums\Patients;

enum PatientCacheKeyEnum: string
{
    case PATIENTS_LIST_ALL = 'patients_list_all::%s';

    public function with(...$params): string
    {
        $str = str($this->value);

        if (count($params) !== $str->substrCount('%s')) {
            throw new \InvalidArgumentException('Invalid number of parameters for ' . $this->name);
        }

        return $str->replaceArray('%s', $params)->toString();

    }
}
