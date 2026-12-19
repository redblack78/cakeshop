from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('cake_builder', '0002_cakedesign_special_instructions'),
        ('orders', '0001_initial'),
    ]

    operations = [
        migrations.AddField(
            model_name='orderitem',
            name='special_instructions',
            field=models.CharField(blank=True, default='', max_length=500),
        ),
    ]
