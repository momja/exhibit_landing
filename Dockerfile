FROM nginx:alpine
COPY index.html focus.html privacy.html terms.html legal.css og-image.png styles.css demo.js analytics.js /usr/share/nginx/html/
COPY robots.txt sitemap.xml /usr/share/nginx/html/
COPY fonts /usr/share/nginx/html/fonts
COPY art/*.svg art/risograph.js /usr/share/nginx/html/art/
# The linked demo: static files generated from the Exhibit repo (see README.md).
COPY demo /usr/share/nginx/html/demo
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 8080
