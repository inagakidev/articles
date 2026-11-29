<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Support\Facades\Vite;
use Laravel\Fortify\Features;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        // Os testes rodam contra o build (public/build), como no CI, mesmo
        // com o `npm run dev` ligado: o public/hot levaria a página e o SSR
        // para o servidor de desenvolvimento, com outro código (D99).
        Vite::useHotFile(storage_path('framework/testing/vite.hot'));
    }

    protected function skipUnlessFortifyHas(string $feature, ?string $message = null): void
    {
        if (! Features::enabled($feature)) {
            $this->markTestSkipped($message ?? "Fortify feature [{$feature}] is not enabled.");
        }
    }
}
