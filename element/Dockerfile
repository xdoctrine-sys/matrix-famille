FROM vectorim/element-web:latest
ENV ELEMENT_WEB_PORT=8080
USER root
RUN awk '/error_page/ && !done { print "    location /.well-known/matrix/ {"; print "        default_type application/json;"; print "        add_header Access-Control-Allow-Origin \"*\";"; print "    }"; done=1 } { print }' /etc/nginx/templates/default.conf.template > /tmp/t && mv /tmp/t /etc/nginx/templates/default.conf.template && chmod 644 /etc/nginx/templates/default.conf.template && grep -q "well-known/matrix" /etc/nginx/templates/default.conf.template
USER nginx
COPY config.json /app/config.json
COPY well-known/ /app/.well-known/matrix/
