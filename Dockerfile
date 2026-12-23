FROM nginx:alpine
COPY index.html focus.html privacy.html terms.html legal.css og-image.png styles.css demo.js analytics.js /usr/share/nginx/html/
COPY robots.txt sitemap.xml /usr/share/nginx/html/
COPY fonts /usr/share/nginx/html/fonts
COPY art/*.svg art/risograph.js /usr/share/nginx/html/art/
# The linked demo: static files generated from the Jigsmith repo (see README.md).
COPY demo /usr/share/nginx/html/demo
# The nginx image fills in OLD_DOMAIN_REDIRECT at startup and leaves nginx's own
# variables alone. Empty means the old address serves the site (see fly.toml).
ENV OLD_DOMAIN_REDIRECT="" NGINX_ENVSUBST_FILTER="^OLD_DOMAIN_REDIRECT$"
COPY nginx.conf /etc/nginx/templates/default.conf.template
EXPOSE 8080
