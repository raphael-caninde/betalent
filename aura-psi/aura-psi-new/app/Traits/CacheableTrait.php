<?php

declare(strict_types = 1);

namespace App\Traits;

use Illuminate\Support\Facades\{Cache};

trait CacheableTrait
{
    /**
     * Armazena um valor no cache.
     *
     * @param string $key
     * @param mixed $value
     * @param int|null $ttl Tempo de vida do cache em minutos. Se for null, usará a configuração padrão.
     * @return void
     */
    public function putCache(string $key, $value, int $ttl = null): void
    {
        $ttl = $ttl ?? config('tool.default_ttl', 60);
        Cache::put($key, $value, $ttl);
    }

    /**
     * Obtém um valor do cache.
     *
     * @param string $key
     * @param mixed $default Valor padrão caso a chave não exista no cache.
     * @return mixed
     */
    public function getCache(string $key, $default = null)
    {
        return Cache::get($key, $default);
    }

    /**
     * Remove um valor do cache.
     *
     * @param string $key
     * @return void
     */
    public function forgetCache(string $key): void
    {
        Cache::forget($key);
    }

    /**
     * Verifica se existe um valor armazenado no cache.
     *
     * @param string $key
     * @return bool
     */
    public function hasCache(string $key): bool
    {
        return Cache::has($key);
    }

    /**
     * Obtenha ou armazene um valor no cache.
     *
     * @param string $key
     * @param int|null $ttl Tempo de vida do cache em minutos. Se for null, usará a configuração padrão.
     * @param \Closure $callback Função que retorna o valor a ser armazenado se não existir no cache.
     * @return mixed
     */
    public function rememberCache(string $key, int $ttl = null, \Closure $callback)
    {
        $ttl = $ttl ?? config('tool.default_ttl', 60);

        return Cache::remember($key, $ttl, $callback);
    }

    /**
     * Obtenha ou armazene permanentemente um valor no cache.
     *
     * @param string $key
     * @param \Closure $callback Função que retorna o valor a ser armazenado se não existir no cache.
     * @return mixed
     */
    public function rememberForeverCache(string $key, \Closure $callback)
    {
        return Cache::rememberForever($key, $callback);
    }

    /**
     * Setters e Getters para todas as chaves de cache
     */

    public function getCacheKeyUserWithRelationships($user_id): string
    {
        return "user_{$user_id}_with_relations";
    }

    public function getCacheKeyCheckIfUserHasToolByKey($user_id): string
    {
        return "check_if_user_{$user_id}_has_tool_by_key";
    }

    public function getCacheKeyUserWithPatientsAndAppointments($user_id): string
    {
        return "user_{$user_id}_with_patients_and_appointments";
    }

    public function getCacheKeyUserWithPatientsAndFinances($user_id): string
    {
        return "user_{$user_id}_with_patients_and_finances";
    }

    public function getCacheKeyPatientsAll($user_id): string
    {
        return "user_{$user_id}_set_all_patients_in_cache";
    }

    public function getCacheKeyAppointmentsAll($user_id): string
    {
        return "user_{$user_id}_set_all_appointments_in_cache";
    }

    public function getCacheKeyFinancesAll($user_id): string
    {
        return "user_{$user_id}_set_all_finances_in_cache";
    }

    public function getLifeClockAll($user_id): string
    {
        return "user_{$user_id}_set_all_lifeClock_in_cache";
    }

    public function getCacheKeyPatientsAllByUser($user_id): string
    {
        return "user_{$user_id}_set_all_patients_by_user_cache";
    }

    /**
     * Key do cache que retorna as sessões filtrando por dia da semana na dashboard
     */
    public function getCacheKeyAppointmentsFilterByWeekDay($user_id): string
    {
        return "user_{$user_id}_set_appointments_filter_by_week_day_in_cache";
    }

    /**
     * Key para inserir no cache todas as sessões por paciente
     */
    public function getCacheKeyAppointmentsByPatient($user_id): string
    {
        return "user_{$user_id}_set_appointments_by_patient_in_cache";
    }

    /*
     * Busca todos os pacotes do paciente pelo patient_id
     * atualmente está sendo utilizado em patientController
     * Não temos um service para package
     */
    public function getCacheKeyPackagesByPatientId($user_id): string
    {
        return "user_{$user_id}_set_packages_by_patient_in_cache";
    }

    /**
     * Todas as assinaturas com o usuário
     */
    public function getCacheKeySubscribersWithUser($user_id): string
    {
        return "user_{$user_id}_set_subscribers_with_user_in_cache";
    }

    /*
     * Todos os usuários ao cache
     * */
    public function getCacheKeyUsersAll($user_id): string
    {
        return "user_{$user_id}_set_all_users_in_cache";
    }

    /**
     * adiciona a query que busca o id da ferramenta agilidade
     * está sendo utilizado na dashboard
     */

    public function getCacheKeyIdAgilidadeTool($user_id): string
    {
        return "user_{$user_id}_set_id_agilidade_tool_in_cache";
    }

    public function getCacheKeyAppointmentsFilterOnDashboard($user_id): string
    {
        return "user_{$user_id}_set_appointments_filter_on_dashboard_in_cache";
    }

    /**
     * Key para cache de agendamentos do calendário
     */
    public function getCacheKeyCalendarAppointments($user_id): string
    {
        return "calendar_appointments_{$user_id}";
    }

    /**
     * Key para cache de agendamentos ordenados
     */
    public function getCacheKeyAllAppointmentsOrderBy($user_id, $column, $direction): string
    {
        return "all_appointments_ordered_by_{$user_id}_{$column}_{$direction}";
    }

    /**
     * Key para cache de agendamentos do dia atual
     */
    public function getCacheKeyTodayAppointments($user_id): string
    {
        return "today_appointments_user_{$user_id}";
    }

    /**
     * Key para cache de agendamentos do dia atual na pagina de sessões do dia
     */
    public function getCacheKeyTodayAppointmentsInTodayPage($user_id): string
    {
        return "today_appointments_user_{$user_id}_in_today_page";
    }

    /**
     * Key para cache de todos os registros de sessões na pagina de todas as sessões.
     */
    public function getCacheKeyAllAppointmentsInAllSessionsPage($user_id): string
    {
        return "all_appointments_user_{$user_id}_in_all_sessions_page";
    }

    public function getCacheKeyPendingPaymentsPatientProcessPaymentProof($patient_id): string
    {
        return "pending_payments_patient_process_payment_proof_{$patient_id}";
    }

    public function getCacheKeyPendingPaymentsForProof($payment_proof_id): string
    {
        return "pending_payments_for_proof_{$payment_proof_id}";
    }

    public function getCacheKeyPendingPackagesForProof($payment_proof_id): string
    {
        return "pending_packages_for_proof_{$payment_proof_id}";
    }

    /**
     * Key para cache de pacientes com agendamentos
     */
    public function getCacheKeyPatientsWithAppointments($user_id): string
    {
        return "user_{$user_id}_set_patients_with_appointments_in_cache";
    }

    /**
     * Key para cache de alertas
     */
    public function getCacheKeyAlerts($user_id): string
    {
        return "user_{$user_id}_set_alerts_in_cache";
    }

    /**
     * Key para cache de existingReview
     */
    public function getCacheKeyExistingReview($user_id): string
    {
        return "existingReview_generate_appointment_data_job_{$user_id}";
    }

    /**
     * Key para cache de reviewData para o job de geração de agendamento
     */
    public function getCacheKeyReviewData($user_id): string
    {
        return "reviewData_generate_appointment_data_job_{$user_id}";
    }

    /**
     * Key para cache de patient_id com settings para o job de geração de agendamento
     */
    public function getCacheKeyPatientWithSettingsInGenerateAppointmentDataJob($patient_id, $user_id): string
    {
        return "patient_{$patient_id}_with_settings_generate_appointment_data_job_{$user_id}";
    }

    /**
     * Key para cache de patients_in_create_with_ia
     */
    public function getCacheKeyPatientsInCreateWithIA($user_id): string
    {
        return "patients_in_create_with_ia_{$user_id}";
    }

    /**
     * Key para cache de job_status
     */
    public function getCacheKeyJobStatus($user_id): string
    {
        return "job_status_{$user_id}";
    }

    /**
     * Limpa todos os caches
     */
    public function cleanCache()
    {
        Cache::flush();
    }

    public function flushCache()
    {
        Cache::flush();
    }
}
