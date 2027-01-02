FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html lang.js assets.js logic.js ride.js plat.js zamek.js kontra.js maze.js arcade.js czolgi.js kaczki.js ring.js lemingi.js sprites.js scenes.js views.js game.js /usr/share/nginx/html/
COPY glos /usr/share/nginx/html/glos
EXPOSE 80
# Cloudflare każe przeglądarce trzymać .js przez 4 h, więc adres skryptu zmienia się razem z treścią
RUN cd /usr/share/nginx/html && sed -i "s/\.js\"/.js?v=$(cat *.js | md5sum | cut -c1-8)\"/" index.html
