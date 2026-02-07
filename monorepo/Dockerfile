FROM jamirperoba/image-base-php8.3:v3

RUN docker-php-ext-configure pcntl --enable-pcntl \
  && docker-php-ext-install \
    pcntl
