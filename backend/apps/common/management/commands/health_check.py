import urllib.request
import json
import os
from django.core.management.base import BaseCommand
from django.db import connection


class Command(BaseCommand):
    help = "Executes a health checkup on database connectivity and pings the backend service"

    def handle(self, *args, **options):
        # 1. Direct DB Check
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1;")
            self.stdout.write(self.style.SUCCESS("[OK] Database connectivity check passed."))
        except Exception as e:
            self.stdout.write(self.style.ERROR(f"[FAIL] Database check failed: {e}"))

        # 2. HTTP Ping Check
        port = os.getenv("PORT", "8000")
        target_base = (
            os.getenv("RENDER_EXTERNAL_URL")
            or os.getenv("BACKEND_URL")
            or f"http://127.0.0.1:{port}"
        ).rstrip("/")
        health_url = f"{target_base}/health/"

        try:
            req = urllib.request.Request(
                health_url,
                headers={"User-Agent": "ERP-CLI-HealthCheck/1.0"},
            )
            with urllib.request.urlopen(req, timeout=10) as resp:
                data = json.loads(resp.read().decode())
                self.stdout.write(
                    self.style.SUCCESS(
                        f"[OK] HTTP Health check to {health_url} returned {resp.status}: {data}"
                    )
                )
        except Exception as e:
            self.stdout.write(
                self.style.WARNING(f"[INFO] HTTP endpoint {health_url} note (server may be offline): {e}")
            )
