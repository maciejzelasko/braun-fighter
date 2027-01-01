FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html assets.js logic.js ride.js sprites.js scenes.js game.js /usr/share/nginx/html/
EXPOSE 80
