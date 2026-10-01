FROM nginx:alpine
COPY index.html privacy.html og-image.png /usr/share/nginx/html/
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 8080
