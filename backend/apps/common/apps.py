import os
import sys
import threading
import time
import urllib.request
import logging
from django.apps import AppConfig

logger = logging.getLogger("erp.health")


def health_check_daemon():
    """
    Sends a health checkup request every 5 minutes (300 seconds)
    to verify health and keep the backend alive on free-tier platforms like Render.
    """
    # Wait 20 seconds after server startup before the initial ping
    time.sleep(20)

    port = os.getenv("PORT", "8000")
    default_url = f"http://127.0.0.1:{port}"
    target_base = os.getenv("RENDER_EXTERNAL_URL") or os.getenv("BACKEND_URL") or default_url
    target_url = f"{target_base.rstrip('/')}/health/"

    while True:
        try:
            req = urllib.request.Request(
                target_url,
                headers={"User-Agent": "ERP-5Min-HealthCheck-Daemon/1.0"},
            )
            with urllib.request.urlopen(req, timeout=15) as resp:
                if resp.status == 200:
                    logger.info(f"[HealthCheck] 5-minute ping to {target_url} succeeded (status {resp.status})")
                else:
                    logger.warning(f"[HealthCheck] Ping returned status {resp.status}")
        except Exception as err:
            logger.warning(f"[HealthCheck] 5-minute ping encountered: {err}")

        # Repeat every 5 minutes (300 seconds)
        time.sleep(300)


class CommonConfig(AppConfig):
    name = 'apps.common'

    def ready(self):
        # Prevent starting background thread during CLI management commands
        cmd = " ".join(sys.argv)
        skip_commands = [
            "migrate",
            "makemigrations",
            "collectstatic",
            "seed_inventory_schema",
            "init_admin",
            "shell",
            "test",
        ]
        if any(sc in cmd for sc in skip_commands):
            return

        thread = threading.Thread(
            target=health_check_daemon,
            daemon=True,
            name="ERP-5Min-HealthCheck-Thread",
        )
        thread.start()
