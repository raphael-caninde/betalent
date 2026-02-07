#!/usr/bin/env bash

PHP_PATH="/usr/bin/php"

git pull origin main
composer dump
composer install
sudo -u www-data $PHP_PATH artisan optimize:clear
php artisan migrate --force
php artisan horizon:terminate
sudo -u www-data $PHP_PATH artisan config:cache
sudo -u www-data $PHP_PATH artisan view:cache
sudo -u www-data $PHP_PATH artisan route:cache
sudo chgrp -R www-data storage bootstrap/cache
sudo chmod -R ug+rwx storage bootstrap/cache
npm install
npm run build
