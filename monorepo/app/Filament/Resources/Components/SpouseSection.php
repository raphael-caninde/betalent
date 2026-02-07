<?php

namespace App\Filament\Resources\Components;

use App\Enums\MaritalStatusEnum;
use App\Enums\RolePersonEnum;
use App\Models\Person;
use App\Rules\EmailAlreadyExists;
use App\Rules\IsCpfCnpjValid;
use Filament\Forms\Components\Section;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;

  class SpouseSection
  {


    private const Role = RolePersonEnum::SPOUSE->value ; 

    public static function make($label = 'Cônjuge')
     {
         return  Section::make($label)
                  ->schema([
                      TextInput::make('spouse_cpf')
                         ->label('CPF')
                         ->mask('999.999.999-99')
                         ->rules(
                            [new IsCpfCnpjValid()]),
                      TextInput::make('spouse_name')
                          ->label('Nome')
                          ->maxLength(255),
                      TextInput::make('spouse_phone')
                          ->label('Telefone')
                          ->mask('(99) 99999-9999'),
                      TextInput::make('spouse_email')
                          ->label('E-mail')
                          ->rules(function ($component) {
                            $record = $component->getRecord();
                            return $record && $record->exists
                                ? ['email']
                                : [new EmailAlreadyExists(Person::class, self::Role)];
                        })
                          ->email(),
                      TextInput::make('spouse_rg')
                          ->label('RG')
                          ->maxLength(255),
                      TextInput::make('spouse_profession')
                          ->label('Profissão'),
                      Select::make('spouse_marital_status')
                          ->label('Estado civil')
                          ->options(MaritalStatusEnum::class)
                          ->live(),
                      AddressSelect::make('spouse_address_id', 'Endereço')
                  ])
                  ->hidden(fn ($get) => !$get('spouse_section_visible'))
                  ->columns(2);
     }

  }
