<?php

declare(strict_types = 1);

namespace App\Services\Tools\Notification;

use App\Models\{Notification, Package};

interface NotificationServiceInterface
{
    public static function sendNotifyWhatsapp(string $number, $message): bool;

    public function updateMessage(Notification $notification, array $data): Notification|bool;

    public static function setToolMessage(string $toolKey, bool $package): string;

    public static function setToolDescription(string $toolKey): string;

    public static function CreateApointmentMessage(): string;

    public static function CreateFinanceMessage(): string;

    public static function create(array $data, string|int $user_id): Notification|bool;

    public static function sendFollowPackageUpMessageToPsi(Package $package, $totalPrice, $datesArray);

    public static function createNotification(string|int $user_id, string $title, string $description, string $type, string $message_type);

    public static function defineMessage(string $description);

    public function setNotifications(string|int $user_id): void;

    public function all();
}
