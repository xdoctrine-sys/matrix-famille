#!/bin/sh
# Démarrage Synapse sur Railway.
# Variables requises : SYNAPSE_SERVER_NAME, PUBLIC_BASEURL, DATABASE_URL, REGISTRATION_SHARED_SECRET.
# Railway fournit PORT. Le volume doit être monté sur /data.
set -eu

: "${SYNAPSE_SERVER_NAME:?manquant}"
: "${PUBLIC_BASEURL:?manquant}"
: "${DATABASE_URL:?manquant}"
: "${REGISTRATION_SHARED_SECRET:?manquant}"
export PORT="${PORT:-8008}"

mkdir -p /data/media_store

# Réécrit homeserver.yaml à chaque démarrage depuis les variables d'environnement.
# Les secrets internes (macaroon, form) sont créés une seule fois dans /data/secrets.json.
python /render_config.py

# Le volume Railway appartient à root ; Synapse tourne en 991:991.
chown -R 991:991 /data

# Crée la clé de signature si elle n'existe pas encore (/data/signing.key).
gosu 991:991 python -m synapse.app.homeserver \
  --config-path /data/homeserver.yaml --generate-keys

export SYNAPSE_CONFIG_PATH=/data/homeserver.yaml
exec /start.py
