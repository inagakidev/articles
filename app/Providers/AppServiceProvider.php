<?php

namespace App\Providers;

use App\Domain\Accounts\Listeners\RecordLoginLockout;
use App\Domain\Accounts\Listeners\SuppressEmailAddress;
use App\Domain\Audit\Actions\AnonymizeRemovedAccount;
use App\Domain\Interactions\Events\CommentPosted;
use App\Domain\Interactions\Events\ContentLiked;
use App\Domain\Notifications\Listeners\NotifyCommentPosted;
use App\Domain\Notifications\Listeners\NotifyContentLiked;
use App\Domain\Reports\Listeners\CloseReportsOfRemovedContent;
use App\Models\Article;
use App\Models\Comment;
use App\Models\User;
use App\Support\Mail\Events\EmailBounced;
use App\Support\Mail\Events\EmailComplained;
use Carbon\CarbonImmutable;
use Illuminate\Auth\Events\Lockout;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\DevCommands;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureDevProcesses();
        $this->configureEvents();
        $this->configureAuthorization();
    }

    /**
     * Regras de autorização sem modelo. Não há liberação geral para a
     * administradora (`Gate::before`), porque ela também tem restrições
     * (D56); as regras de cada modelo ficam nas Policies.
     */
    protected function configureAuthorization(): void
    {
        Gate::define('access-admin', fn (User $user): bool => $user->is_admin);
    }

    /**
     * Reações a eventos do framework. Os listeners do domínio ficam em
     * app/Domain/<Módulo>/Listeners e são registrados aqui.
     */
    protected function configureEvents(): void
    {
        Event::listen(Lockout::class, RecordLoginLockout::class);

        // Notificações reagem a Interactions sem que ele saiba delas (D90)
        Event::listen(CommentPosted::class, NotifyCommentPosted::class);
        Event::listen(ContentLiked::class, NotifyContentLiked::class);

        // Avisos do provedor de e-mail, já traduzidos para eventos próprios (D71)
        Event::listen([EmailBounced::class, EmailComplained::class], SuppressEmailAddress::class);

        // Conteúdo que sai de vez encerra as denúncias abertas dele (RF-175, D91)
        Comment::deleting(fn (Comment $comment) => app(CloseReportsOfRemovedContent::class)->comment($comment));
        Article::forceDeleting(fn (Article $article) => app(CloseReportsOfRemovedContent::class)->article($article));
        User::deleting(fn (User $user) => app(CloseReportsOfRemovedContent::class)->user($user));

        // A auditoria deixa de identificar a conta que sai (RF-057, RF-292)
        User::deleting(fn (User $user) => app(AnonymizeRemovedAccount::class)->handle($user));
    }

    /**
     * O `composer dev` sobe servidor, fila, logs e Vite; o agendador entra
     * junto para que as rotinas de routes/console.php rodem localmente.
     */
    protected function configureDevProcesses(): void
    {
        DevCommands::artisan('schedule:work', 'scheduler');
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        // Relação carregada sem `with()` vira erro fora de produção: o N+1
        // aparece nos testes e no desenvolvimento, não no ar (p7-09)
        Model::preventLazyLoading(! app()->isProduction());

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        // Mínimo de 8 e nenhuma senha que já apareceu em vazamentos (D72). A
        // consulta envia só o começo do hash; fora do ar, a senha é aceita.
        // Nos testes ela fica desligada para não depender da rede.
        Password::defaults(fn (): Password => app()->runningUnitTests()
            ? Password::min(8)
            : Password::min(8)->uncompromised(),
        );
    }
}
