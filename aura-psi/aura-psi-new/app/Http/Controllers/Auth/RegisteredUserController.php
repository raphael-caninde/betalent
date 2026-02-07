<?php

namespace App\Http\Controllers\Auth;

use App\Enums\WhatsApp\WhatsAppButtonReplyEnum;
use App\Http\Controllers\Controller;
use App\Models\{User};
use App\Services\Tools\Notification\NotificationService;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\{RedirectResponse, Request};
use Illuminate\Support\Facades\{Auth, Hash};
use Illuminate\Validation\Rules;
use Illuminate\Validation\Rule;
use Inertia\{Inertia, Response};
use App\Services\Tools\Notification\NotificationServiceInterface;

class RegisteredUserController extends Controller
{
    public function __construct(
        protected NotificationServiceInterface $notificationService,
    ) {
    }

    /**
     * Display the registration view.
     */
    public function create(): Response|RedirectResponse
    {
        return Inertia::render('Auth/Register');
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name'  => 'required|string|max:255',
            'phone' => 'required|string|max:19|unique:' . User::class,
            'email' => 'required|string|lowercase|email|max:255|unique:' . User::class,
            // 'crp'   => ['required', Rule::unique('users', 'crp'), 'string'],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $user = User::create([
            'name'            => $request->name,
            'email'           => $request->email,
            'phone'           => $request->phone,
            // 'crp'             => $request->crp,
            'password'        => Hash::make($request->password)
        ]);

        $this->notificationService->setNotifications($user->id);

        // // Cria o cliente na Stripe
        // $user->createAsStripeCustomer([
        //     'name' => $request->name,
        //     'email' => $request->email,
        //     'phone' => $request->phone
        // ]);

        event(new Registered($user));

        Auth::login($user);

        $message_to_sender = "Oiii, {$user->name}! Aqui é a Aura :)"
        . "\n\n"
        . "Primeiramente, parabéns por ter tomado a decisão de organizar sua rotina! Os pacientes percebem logo de cara quando um psi sabe se organizar... (e fiquei muito feliz que me escolheu para te ajudar nisso 🥹)"
        . "\n\n"
        . "Esse é o meu número *oficial*, então sempre que um paciente confirmar a presença dele nas sessões, te pagar ou fizer qualquer coisa, iremos te avisar por aqui... já salva meu contato aí 😉"
        . "\n\n"
        . "Enfim, espero que consiga aproveitar ao máximo o que tenho para te oferecer ☺️"
        . "\n\n"
        . "Qualquer coisa, só apertar o botão *Suporte* que alguém irá te ajudar!"
        . "\n\n"
        . "Atenciosamente,\n"
        . "Aura Psi 💙";

        $buttons = [
            [
                'id'    => WhatsAppButtonReplyEnum::SUPPORT->value,
                'type'  => 'REPLY',
                'label' => 'Suporte',
            ],
        ];

        NotificationService::sendNotifyWhatsapp($user->phone, $message_to_sender, $buttons);

        return redirect(route('dashboard', absolute: false));
    }
}
