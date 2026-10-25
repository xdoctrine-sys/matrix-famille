"""Génère /data/homeserver.yaml à partir des variables d'environnement Railway."""
import json
import os
import secrets
import urllib.parse

DATA = "/data"
env = os.environ

secrets_path = os.path.join(DATA, "secrets.json")
if os.path.exists(secrets_path):
    with open(secrets_path) as f:
        stored = json.load(f)
else:
    stored = {
        "macaroon_secret_key": secrets.token_urlsafe(48),
        "form_secret": secrets.token_urlsafe(48),
    }
    with open(secrets_path, "w") as f:
        json.dump(stored, f)
    os.chmod(secrets_path, 0o600)

# Synapse n'accepte pas une URL postgres : on la découpe.
db = urllib.parse.urlparse(env["DATABASE_URL"])

config = {
    "server_name": env["SYNAPSE_SERVER_NAME"],
    "public_baseurl": env["PUBLIC_BASEURL"].rstrip("/") + "/",
    "serve_server_wellknown": True,
    "pid_file": f"{DATA}/homeserver.pid",
    "report_stats": False,
    "listeners": [
        {
            "port": int(env.get("PORT", "8008")),
            "bind_addresses": ["0.0.0.0"],
            "type": "http",
            "tls": False,
            "x_forwarded": True,
            "resources": [{"names": ["client", "federation"], "compress": False}],
        }
    ],
    "database": {
        "name": "psycopg2",
        # La base Postgres de Railway n'est pas en locale C.
        "allow_unsafe_locale": True,
        "args": {
            "user": urllib.parse.unquote(db.username or ""),
            "password": urllib.parse.unquote(db.password or ""),
            "host": db.hostname,
            "port": db.port or 5432,
            "database": db.path.lstrip("/"),
            "cp_min": 1,
            "cp_max": 5,
        },
    },
    "media_store_path": f"{DATA}/media_store",
    "max_upload_size": "50M",
    "signing_key_path": f"{DATA}/signing.key",
    "trusted_key_servers": [{"server_name": "matrix.org"}],
    "suppress_key_server_warning": True,
    # Inscription ouverte a tous : plus de jeton d'invitation. Aucune
    # verification e-mail ni CAPTCHA n'est configuree, donc l'inscription
    # est explicitement autorisee sans verification. Les limites de
    # frequence natives de Synapse (rc_registration) restent en vigueur :
    # aucun override n'est ajoute.
    "enable_registration": True,
    "registration_requires_token": False,
    "enable_registration_without_verification": True,
    "registration_shared_secret": env["REGISTRATION_SHARED_SECRET"],
    "macaroon_secret_key": stored["macaroon_secret_key"],
    "form_secret": stored["form_secret"],
    # Limite la mémoire utilisée par les caches (Railway facture la RAM).
    "caches": {"global_factor": 0.5},
    # Captcha à l'inscription (actif seulement si les deux clés existent).
    **({
        "enable_registration_captcha": True,
        "recaptcha_public_key": env["RECAPTCHA_PUBLIC_KEY"],
        "recaptcha_private_key": env["RECAPTCHA_PRIVATE_KEY"],
    } if env.get("RECAPTCHA_PUBLIC_KEY") and env.get("RECAPTCHA_PRIVATE_KEY") else {}),
}

# Le JSON est du YAML valide : pas besoin de dépendance supplémentaire.
with open(os.path.join(DATA, "homeserver.yaml"), "w") as f:
    json.dump(config, f, indent=2)
