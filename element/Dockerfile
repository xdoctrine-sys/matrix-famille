# Remplacer "latest" par une version précise (ex. v1.12.x) une fois le déploiement validé.
FROM vectorim/element-web:latest

# L'image lit ELEMENT_WEB_PORT (80 par défaut). Sur Railway, mettre aussi PORT=8080
# dans les variables du service pour que le domaine public pointe sur ce port.
ENV ELEMENT_WEB_PORT=8080

COPY config.json /app/config.json
