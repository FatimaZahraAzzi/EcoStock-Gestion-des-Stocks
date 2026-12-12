from django.db import migrations, models


def set_existing_vendors_to_mad(apps, schema_editor):
    Vendor = apps.get_model("vendors", "Vendor")
    Vendor.objects.filter(currency="INR").update(currency="MAD")


class Migration(migrations.Migration):

    dependencies = [
        ("vendors", "0005_rename_tax_number_vendor_gstin"),
    ]

    operations = [
        migrations.AlterField(
            model_name="vendor",
            name="currency",
            field=models.CharField(default="MAD", max_length=10),
        ),
        migrations.RunPython(set_existing_vendors_to_mad, migrations.RunPython.noop),
    ]
