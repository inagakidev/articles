{{--
    Manutenção (D103): responde antes da sessão e do Inertia, então é uma
    página simples, com as cores do site e nos dois temas, sem JavaScript.
--}}
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ __('errors.503.title') }} - {{ config('app.name') }}</title>
    <style>
        :root { color-scheme: light dark; --bg: #fffdf8; --surface: #ffffff; --text: #292638; --muted: #6b6675; --accent: #6e48af; --border: #ede8e1; }
        @media (prefers-color-scheme: dark) { :root { --bg: #292638; --surface: #342e42; --text: #ffffff; --muted: #d2c9de; --accent: #c6acfa; --border: #51465f; } }
        * { box-sizing: border-box; }
        body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px 16px; background: var(--bg); color: var(--text); font: 16px/1.6 system-ui, -apple-system, 'Segoe UI', sans-serif; }
        main { max-width: 480px; display: flex; flex-direction: column; gap: 14px; padding: 32px; border: 1px solid var(--border); border-radius: 28px; background: var(--surface); }
        .brand { font-weight: 800; font-size: 20px; color: var(--accent); }
        .code { font-size: 12px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--muted); }
        h1 { margin: 0; font-size: 30px; line-height: 1.2; letter-spacing: -.02em; }
        p { margin: 0; color: var(--muted); }
    </style>
</head>
<body>
    <main>
        <span class="brand">he4rt ink</span>
        <span class="code">{{ __('errors.code', ['status' => 503]) }}</span>
        <h1>{{ __('errors.503.title') }}</h1>
        <p>{{ __('errors.503.text') }}</p>
    </main>
</body>
</html>
