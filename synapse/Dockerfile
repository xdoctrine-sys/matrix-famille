# Remplacer "latest" par une version précise (ex. v1.xxx.0) une fois le déploiement validé.
FROM matrixdotorg/synapse:latest

COPY render_config.py /render_config.py
COPY railway-start.sh /railway-start.sh
RUN chmod +x /railway-start.sh

ENTRYPOINT ["/railway-start.sh"]
