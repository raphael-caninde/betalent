<?php

namespace App\Models\Tools\Notifications;

use App\Models\Patients\Patient;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Casts\Attribute;

/**
 * @method static create(array $array)
 */
class WhatsappNotificationMessage extends Model
{
    /**
     * Os campos que podem ser preenchidos via mass assignment.
     */
    protected $fillable = [
        'related_type',          // Polimórfico: AuraCalendarEvent, etc.
        'related_id',
        'user_id',               // Psicólogo responsável
        'patient_id',            // Paciente destinatário
        'message_type',          // Tipo (reminder, presence_confirmation, etc)
        'sender_phone',          // Número do WhatsApp usado para enviar
        'recipient_phone',       // Telefone do destinatário
        'wa_message_id',         // ID da mensagem na API do WhatsApp
        'template_name',
        'status',                // pending, sent, delivered, read, responded, etc.
        'send_at',
        'delivered_at',
        'read_at',
        'responded_at',
        'response_data',
    ];

    /**
     * Casts automáticos para datas e json.
     */
    protected $casts = [
        'send_at'        => 'datetime',
        'delivered_at'   => 'datetime',
        'read_at'        => 'datetime',
        'responded_at'   => 'datetime',
        'response_data'  => 'array',   // Automaticamente JSON
    ];

    /**
     * Relacionamento polimórfico (AuraCalendarEvent/etc).
     */
    public function related()
    {
        return $this->morphTo();
    }

    /**
     * Relacionamento com o psicólogo (user).
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Relacionamento com o paciente.
     */
    public function patient()
    {
        return $this->belongsTo(Patient::class);
    }

    /**
     * Acesso simples a resposta tipo botão do WhatsApp.
     */
    public function buttonPayload(): ?string
    {
        return $this->response_data['button']['payload'] ?? null;
    }

    /**
     * Filtro de escopo para tipo.
     */
    public function scopeOfType($query, string $type)
    {
        return $query->where('message_type', $type);
    }

    /**
     * Filtro de escopo para status.
     */
    public function scopeStatus($query, string $status)
    {
        return $query->where('status', $status);
    }

    /**
     * Filtro para mensagens recentes por paciente.
     */
    public function scopeForPatient($query, $patientId)
    {
        return $query->where('patient_id', $patientId);
    }
}
