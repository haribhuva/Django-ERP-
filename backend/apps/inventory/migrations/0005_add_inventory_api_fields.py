from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ('inventory', '0004_alter_inventory_image'),
    ]

    operations = [
        migrations.RunSQL(
            sql="""
                ALTER TABLE inventory_inventory ADD COLUMN IF NOT EXISTS sku varchar(50) NOT NULL DEFAULT '';
                ALTER TABLE inventory_inventory ADD COLUMN IF NOT EXISTS name varchar(150) NOT NULL DEFAULT '';
                ALTER TABLE inventory_inventory ADD COLUMN IF NOT EXISTS category varchar(80) NOT NULL DEFAULT '';
                ALTER TABLE inventory_inventory ADD COLUMN IF NOT EXISTS stock integer NOT NULL DEFAULT 0;
                ALTER TABLE inventory_inventory ADD COLUMN IF NOT EXISTS reorder_point integer NOT NULL DEFAULT 0;
                ALTER TABLE inventory_inventory ADD COLUMN IF NOT EXISTS price numeric(12, 2) NOT NULL DEFAULT 0;
                CREATE UNIQUE INDEX IF NOT EXISTS inventory_inventory_sku_uniq ON inventory_inventory (sku);
            """,
            reverse_sql="""
                DROP INDEX IF EXISTS inventory_inventory_sku_uniq;
                ALTER TABLE inventory_inventory DROP COLUMN IF EXISTS price;
                ALTER TABLE inventory_inventory DROP COLUMN IF EXISTS reorder_point;
                ALTER TABLE inventory_inventory DROP COLUMN IF EXISTS stock;
                ALTER TABLE inventory_inventory DROP COLUMN IF EXISTS category;
                ALTER TABLE inventory_inventory DROP COLUMN IF EXISTS name;
                ALTER TABLE inventory_inventory DROP COLUMN IF EXISTS sku;
            """,
        ),
    ]
