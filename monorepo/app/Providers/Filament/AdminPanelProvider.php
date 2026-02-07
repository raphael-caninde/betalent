<?php
namespace App\Providers\Filament;


use App\Filament\Resources\ClientResource;
use App\Filament\Resources\CityResource;
use App\Filament\Resources\CompanyResource;
use App\Filament\Resources\ConstructionCompanyResource;
use App\Filament\Resources\EnterpriseResource;
use App\Filament\Resources\PropertyResource;
use App\Filament\Resources\SellerResource;
use App\Filament\Resources\TrailResource;
use App\Filament\Resources\UserResource;
use Filament\Facades\Filament;
use Filament\Http\Middleware\Authenticate;
use Filament\Http\Middleware\DisableBladeIconComponents;
use Filament\Http\Middleware\DispatchServingFilamentEvent;
use Filament\Navigation\NavigationBuilder;
use Filament\Navigation\UserMenuItem;
use Filament\Panel;
use Filament\PanelProvider;
use Filament\Support\Colors\Color;
use Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse;
use Illuminate\Cookie\Middleware\EncryptCookies;
use Illuminate\Foundation\Http\Middleware\VerifyCsrfToken;
use Illuminate\Routing\Middleware\SubstituteBindings;
use Illuminate\Session\Middleware\AuthenticateSession;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\View\Middleware\ShareErrorsFromSession;

class AdminPanelProvider extends PanelProvider
{
    public function panel(Panel $panel): Panel


    {
        return $panel
            ->default()
            ->id('admin')
            ->path('admin')
            ->login()
            ->profile()
            ->colors([
                'primary' => Color::Violet,
            ])
            ->viteTheme('resources/css/filament/admin/theme.css')
            ->discoverResources(in: app_path('Filament/Resources'), for: 'App\\Filament\\Resources')
            ->discoverPages(in: app_path('Filament/Pages'), for: 'App\\Filament\\Pages')
            ->discoverWidgets(in: app_path('Filament/Widgets'), for: 'App\\Filament\\Widgets')
            ->widgets([
            ])
            ->brandName(function () {
                $postfix = config('app.env') == 'local' ? " [ DEV ]" : "";
                return config('app.name') . $postfix;
            })
            ->middleware([
                EncryptCookies::class,
                AddQueuedCookiesToResponse::class,
                StartSession::class,
                AuthenticateSession::class,
                ShareErrorsFromSession::class,
                VerifyCsrfToken::class,
                SubstituteBindings::class,
                DisableBladeIconComponents::class,
                DispatchServingFilamentEvent::class,
            ])
            ->authMiddleware([
                Authenticate::class,
            ])
            ->navigation(function (NavigationBuilder $builder): NavigationBuilder {
                $isSuperAdmin = auth()->check() && auth()->user()->hasRole('Super Admin');

                $navigationItems = [];

                if ($isSuperAdmin) {
                    $navigationItems = array_merge(
                    TrailResource::getNavigationItems(),
                    ClientResource::getNavigationItems(),
                    SellerResource::getNavigationItems(),
                    CompanyResource::getNavigationItems(),
                    PropertyResource::getNavigationItems(),
                );
            }

            return $builder->items($navigationItems);

            });

    }

    public function boot(): void
    {
        Filament::serving(function(){
            Filament::registerUserMenuItems([
                UserMenuItem::make()
                ->label('Usuários')
                ->url(UserResource::getUrl())
                ->icon('heroicon-s-users')
            ]);
        });
    }

}
