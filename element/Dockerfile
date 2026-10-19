FROM vectorim/element-web:v1.12.31
ENV ELEMENT_WEB_PORT=8080
USER root

# Injection .well-known identique a la production.
RUN awk '/error_page/ && !done { print "    location /.well-known/matrix/ {"; print "        default_type application/json;"; print "        add_header Access-Control-Allow-Origin \"*\";"; print "    }"; done=1 } { print }' /etc/nginx/templates/default.conf.template > /tmp/t && mv /tmp/t /etc/nginx/templates/default.conf.template && chmod 644 /etc/nginx/templates/default.conf.template && grep -q "well-known/matrix" /etc/nginx/templates/default.conf.template

# Correctif valide sur element-test : polyfill Promise.withResolvers + ajustements
# d'interface mobile, servis en meme origine et charges AVANT le bundle Element
# (donc avant checkBrowserFeatures).
# mobile-user-menu.js ajoute une entree de deconnexion native dans le menu du
# compte (il s'auto-amorce, l'ordre des <script> n'est pas critique).
COPY promise-with-resolvers.js /app/promise-with-resolvers.js
COPY mobile-auth.css /app/mobile-auth.css
COPY mobile-user-menu.js /app/mobile-user-menu.js
RUN awk '{ if ($0 ~ /<\/head>/ && !done) { print "    <link rel=\"stylesheet\" href=\"mobile-auth.css\" />"; print "    <script src=\"promise-with-resolvers.js\"></script>"; print "    <script src=\"mobile-user-menu.js\"></script>"; done=1 } print }' /app/index.html > /tmp/index.html && mv /tmp/index.html /app/index.html && grep -q 'promise-with-resolvers.js' /app/index.html && grep -q 'mobile-auth.css' /app/index.html && grep -q 'mobile-user-menu.js' /app/index.html

USER nginx
COPY config.json /app/config.json
COPY well-known/ /app/.well-known/matrix/
