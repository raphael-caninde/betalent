<?php

namespace App\Enums\Patients\Settings\Appointment;

/**
 * '36h_before': '36h antes da sessão',
 * '24h_before': '24h antes da sessão',
 * '12h_before': '12h antes da sessão',
 * '1h_before': '1h antes da sessão',
 * '30m_before': '30min antes da sessão',
 */
enum ReminderTime: string
{
    CASE THIRTY_SIX_HOURS_BEFORE = '36h_before';
    CASE TWENTY_FOUR_HOURS_BEFORE = '24h_before';
    CASE TWELVE_HOURS_BEFORE = '12h_before';
    CASE ONE_HOUR_BEFORE = '1h_before';
    CASE THIRTY_MINUTES_BEFORE = '30m_before';
}
