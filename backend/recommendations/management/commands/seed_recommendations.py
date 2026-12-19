"""Seed a small, repeatable ratings dataset for demonstrating recommendations.

Usage (after `python manage.py seed_data`):
    python manage.py seed_recommendations

The synthetic sample accounts are inactive and cannot log in. The normal `demo`
account remains usable and receives a small starter profile for the demo UI.
"""
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from products.models import Product
from recommendations.models import ProductRating


PROFILES = {
    # The current demo customer can sign in with the credentials documented in README.md.
    'demo': {
        'Strawberry Dream': 5,
        'Cherry on Top': 5,
        'Spring Garden Cake': 4,
        'Triple Chocolate Fudge': 2,
    },
    'sample_mia': {
        'Strawberry Dream': 5,
        'Cherry on Top': 4,
        'Spring Garden Cake': 5,
        'Triple Chocolate Fudge': 2,
        'Two-Tier Celebration Cake': 4,
    },
    'sample_noah': {
        'Triple Chocolate Fudge': 5,
        'Dark Cherry Forest': 5,
        'Red Velvet Romance': 4,
        'Chocolate Cupcakes (box of 6)': 5,
        'Strawberry Dream': 2,
    },
    'sample_ava': {
        'Classic Birthday Cake': 5,
        'Rainbow Sprinkle Party': 5,
        'Vanilla Cupcakes (box of 6)': 4,
        'Strawberry Dream': 3,
    },
    'sample_eli': {
        'Three-Tier Wedding Cake': 5,
        'Two-Tier Celebration Cake': 5,
        'Spring Garden Cake': 3,
        'Classic Birthday Cake': 2,
    },
}


class Command(BaseCommand):
    help = 'Create sample customer ratings for demonstrating the hybrid recommender.'

    def handle(self, *args, **options):
        User = get_user_model()
        products = {p.name: p for p in Product.objects.filter(is_available=True)}
        if not products:
            self.stdout.write(self.style.WARNING('No products found. Run `python manage.py seed_data` first.'))
            return

        created_count = 0
        updated_count = 0
        for username, profile in PROFILES.items():
            user, created = User.objects.get_or_create(
                username=username,
                defaults={
                    'email': f'{username}@example.invalid',
                    'first_name': 'Demo' if username == 'demo' else 'Sample',
                    'is_active': username == 'demo',
                },
            )
            if username != 'demo':
                user.is_active = False
                user.set_unusable_password()
                user.save(update_fields=['is_active', 'password'])
            if created and username == 'demo':
                user.set_password('demo12345')
                user.save(update_fields=['password'])

            for product_name, score in profile.items():
                product = products.get(product_name)
                if product is None:
                    continue
                _rating, was_created = ProductRating.objects.update_or_create(
                    user=user, product=product, defaults={'score': score}
                )
                if was_created:
                    created_count += 1
                else:
                    updated_count += 1

        self.stdout.write(self.style.SUCCESS(
            f'Recommendation demo data ready: {created_count} ratings created, '
            f'{updated_count} existing ratings refreshed. Demo login: demo / demo12345.'
        ))
