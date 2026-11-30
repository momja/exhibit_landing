FROM nginx:alpine
COPY index.html privacy.html og-image.png styles.css demo.js /usr/share/nginx/html/
COPY fonts /usr/share/nginx/html/fonts
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 8080
