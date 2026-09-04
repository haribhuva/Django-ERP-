import os
import sys

# 1. delete db.sqlite3 if exists
if os.path.exists('db.sqlite3'):
    os.remove('db.sqlite3')

# 2. setup django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
import django
django.setup()

# 3. run migrations
from django.core.management import call_command
call_command('migrate')

# 4. create superuser
from django.contrib.auth import get_user_model
User = get_user_model()
if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser('admin', 'admin@example.com', 'admin123')
    print("Superuser admin created with password admin123")
else:
    u = User.objects.get(username='admin')
    u.set_password('admin123')
    u.save()
    print("Superuser admin password reset to admin123")
