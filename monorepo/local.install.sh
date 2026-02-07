#!/usr/bin/env bash

echo -e "++++++++++++++++ Install Trilha ++++++++++++++++++++++"
docker-compose rm
docker-compose up -d --build

docker exec -it trilha composer install
if [ ! -f .env ]; then
  docker exec -it trilha cp .env.example .env
fi
docker exec -it trilha php artisan key:generate
docker exec -it trilha php artisan migrate:fresh
docker exec -it trilha php artisan permissions:sync
docker exec -it trilha php artisan db:seed
docker exec -it trilha npm install
docker exec -it trilha npm run build
docker exec -it trilha php artisan storage:link
docker exec -it trilha chgrp -R www-data storage bootstrap/cache
docker exec -it trilha chmod -R ug+rwx storage bootstrap/cache



echo -e "++++++++++++++++ System installed success ++++++++++++++++++++++"
echo -e "http://trilha"


