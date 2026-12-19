from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('cake_builder', '0001_initial'),
    ]

    operations = [
        migrations.AddField(
            model_name='cakedesign',
            name='special_instructions',
            field=models.CharField(blank=True, default='', help_text='Private instructions for the bakery; never rendered on the cake.', max_length=500),
        ),
    ]
