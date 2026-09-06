import os
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model


class Command(BaseCommand):
    help = "Creates an initial admin/superuser if none exists (ideal for Render deployment)"

    def handle(self, *args, **options):
        User = get_user_model()
        username = os.getenv("ADMIN_USERNAME", "admin")
        email = os.getenv("ADMIN_EMAIL", "admin@erp.local")
        password = os.getenv("ADMIN_PASSWORD", "Admin@12345")

        if not User.objects.filter(is_superuser=True).exists():
            User.objects.create_superuser(
                username=username,
                email=email,
                password=password,
            )
            self.stdout.write(
                self.style.SUCCESS(
                    f"Superuser '{username}' created successfully with email '{email}'."
                )
            )
        else:
            self.stdout.write(
                self.style.WARNING("Superuser already exists. Skipping creation.")
            )
