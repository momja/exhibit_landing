FROM nginx:alpine
COPY index.html privacy.html og-image.png /usr/share/nginx/html/
RUN printf 'server {\n  listen 8080;\n  root /usr/share/nginx/html;\n  index index.html;\n  gzip on;\n  location / { try_files $uri $uri/ =404; }\n}\n' > /etc/nginx/conf.d/default.conf
EXPOSE 8080
