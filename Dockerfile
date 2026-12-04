FROM php:8.4-cli

# Dependências do sistema e extensões PHP
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        curl \
        libfreetype-dev \
        libicu-dev \
        libjpeg62-turbo-dev \
        libpng-dev \
        libwebp-dev \
        libzip-dev \
        unzip \
        xz-utils \
    && docker-php-ext-configure gd --with-freetype --with-jpeg --with-webp \
    && docker-php-ext-install sockets pdo_mysql zip intl gd \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Instala Node.js 24
RUN curl -fsSL https://nodejs.org/dist/latest-v24.x/SHASUMS256.txt -o /tmp/node-shasums \
    && NODE_VERSION="$(grep -m1 -o 'node-v24\.[0-9]*\.[0-9]*-linux-x64.tar.xz' /tmp/node-shasums | sed 's/node-v//; s/-linux-x64.tar.xz//')" \
    && curl -fsSLO "https://nodejs.org/dist/v${NODE_VERSION}/node-v${NODE_VERSION}-linux-x64.tar.xz" \
    && tar -xJf "node-v${NODE_VERSION}-linux-x64.tar.xz" -C /usr/local --strip-components=1 \
    && rm -f /tmp/node-shasums "node-v${NODE_VERSION}-linux-x64.tar.xz" \
    && node --version \
    && npm --version

WORKDIR /var/www/html
