FROM node:22-bookworm-slim AS node

FROM dunglas/frankenphp:php8.4-bookworm
RUN install-php-extensions pdo_pgsql gd zip intl bcmath
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm

WORKDIR /app
COPY . .
RUN mkdir -p bootstrap/cache storage/logs storage/framework/cache/data storage/framework/sessions storage/framework/views \
 && composer install --no-dev --optimize-autoloader --no-interaction \
 && cp .env.example .env && php artisan key:generate --force \
 && php artisan wayfinder:generate --with-form \
 && npm ci && npm run build \
 && rm -rf node_modules .env
RUN setcap -r /usr/local/bin/frankenphp || true

CMD ["sh", "-c", "php artisan migrate --force && php artisan app:make-admin && frankenphp php-server --root public/ --listen :${PORT:-10000}"]
