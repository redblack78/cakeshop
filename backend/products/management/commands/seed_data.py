"""Fill the database with demo categories, products (with generated cake images),
decoration elements and a demo customer.   Usage: python manage.py seed_data"""
from io import BytesIO

from django.contrib.auth import get_user_model
from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from PIL import Image, ImageDraw

from cake_builder.models import DesignElement
from products.models import Category, Product


def lighter(c, f):
    return tuple(int(v + (255 - v) * f) for v in c)


def make_cake_image(bg, body, frost, topping, tiers=1):
    """Draw a simple side-view cake with Pillow (no external image files needed)."""
    S, size = 3, 640
    W = size * S
    img = Image.new('RGB', (W, W), bg)
    d = ImageDraw.Draw(img)
    d.ellipse([W * .10, W * .71, W * .90, W * .91], fill=lighter(bg, .35))
    d.ellipse([W * .13, W * .72, W * .87, W * .87], fill=(255, 255, 255))
    cx, top_y, width = W / 2, W * .80, W * .56
    height = W * (.26 if tiers == 1 else .16)
    drips = [.07, .03, .09, .04, .08, .035, .06]
    for _ in range(tiers):
        x0, x1, y1 = cx - width / 2, cx + width / 2, top_y
        y0 = y1 - height
        d.rounded_rectangle([x0, y0, x1, y1], radius=W * .02, fill=body)
        d.rectangle([x0, y0 + height * .48, x1, y0 + height * .56], fill=lighter(body, .55))
        d.rounded_rectangle([x0 - W * .01, y0 - W * .02, x1 + W * .01, y0 + W * .03], radius=W * .025, fill=frost)
        for i, ln in enumerate(drips):
            dx = x0 + (i + .5) * (x1 - x0) / len(drips)
            d.rounded_rectangle([dx - W * .018, y0, dx + W * .018, y0 + W * ln * 1.4], radius=W * .018, fill=frost)
        top_y, width = y0 - W * .02, width * .72
    ty = top_y
    if topping == 'cherry':
        for dx in (-.06, 0, .06):
            d.line([cx + W * dx, ty - W * .06, cx + W * dx + W * .015, ty - W * .11], fill=(70, 120, 60), width=int(W * .006))
            d.ellipse([cx + W * dx - W * .035, ty - W * .07, cx + W * dx + W * .035, ty], fill=(200, 30, 60))
    elif topping == 'strawberry':
        for dx in (-.09, -.03, .03, .09):
            r = W * .04
            d.ellipse([cx + W * dx - r, ty - r * 1.5, cx + W * dx + r, ty + r * .2], fill=(225, 45, 70))
            d.polygon([(cx + W * dx - r * .8, ty - r * 1.4), (cx + W * dx + r * .8, ty - r * 1.4), (cx + W * dx, ty - r * 1.9)], fill=(80, 150, 80))
    elif topping == 'candles':
        for dx, col in ((-.08, (120, 190, 255)), (0, (255, 200, 90)), (.08, (255, 130, 170))):
            x = cx + W * dx
            d.rectangle([x - W * .01, ty - W * .11, x + W * .01, ty], fill=col)
            d.ellipse([x - W * .012, ty - W * .15, x + W * .012, ty - W * .115], fill=(255, 190, 40))
    elif topping == 'flowers':
        for dx, col in ((-.09, (255, 255, 255)), (0, (255, 214, 120)), (.09, (255, 190, 210))):
            x, y, r = cx + W * dx, ty - W * .02, W * .022
            for ox, oy in ((-1, 0), (1, 0), (0, -1), (0, 1), (-.7, -.7), (.7, .7)):
                d.ellipse([x + ox * r * 1.2 - r, y + oy * r * 1.2 - r, x + ox * r * 1.2 + r, y + oy * r * 1.2 + r], fill=col)
            d.ellipse([x - r * .8, y - r * .8, x + r * .8, y + r * .8], fill=(240, 170, 60))
    elif topping == 'sprinkles':
        cols = [(255, 90, 130), (90, 170, 255), (255, 210, 80), (110, 210, 150), (255, 255, 255)]
        for i in range(44):
            x = cx + (((i * 53) % 100) - 50) / 100 * width * .8
            y = ty - W * .01 + ((i * 29) % 7) * W * .004
            d.line([x, y, x + W * .014 * (1 if i % 2 else -1), y + W * .008], fill=cols[i % 5], width=int(W * .007))
    elif topping == 'chocolate':
        for dx in (-.1, -.03, .04, .1):
            d.rounded_rectangle([cx + W * dx - W * .025, ty - W * .06, cx + W * dx + W * .025, ty + W * .005], radius=W * .008, fill=(74, 42, 30))
        d.ellipse([cx - W * .03, ty - W * .1, cx + W * .03, ty - W * .04], fill=(255, 200, 70))
    return img.resize((size, size), Image.LANCZOS)


CATEGORIES = [
    ('Birthday cakes', 'birthday', 'Candles, sprinkles and celebration.'),
    ('Chocolate cakes', 'chocolate', 'Rich, dark and deeply chocolatey.'),
    ('Fruit cakes', 'fruit', 'Fresh fruit and light sponge.'),
    ('Cupcakes & minis', 'minis', 'Small treats for sharing.'),
    ('Celebration tiers', 'tiers', 'Tiered cakes for weddings and big days.'),
]
BG = (253, 232, 238)
PRODUCTS = [
    # name, category slug, price, description, body, frost, topping, tiers, featured
    ('Strawberry Dream', 'fruit', '32.00', 'Vanilla sponge layered with cream and fresh strawberries, finished with pink buttercream.', (250, 224, 200), (255, 190, 205), 'strawberry', 1, True),
    ('Classic Birthday Cake', 'birthday', '28.00', 'Soft vanilla layers, sky-blue frosting and three candles ready to light.', (255, 236, 190), (180, 215, 250), 'candles', 1, True),
    ('Triple Chocolate Fudge', 'chocolate', '35.00', 'Three layers of chocolate sponge with ganache, topped with chocolate shards.', (110, 65, 48), (88, 52, 40), 'chocolate', 1, True),
    ('Cherry on Top', 'fruit', '30.00', 'Vanilla cake with whipped cream frosting and glossy cherries.', (255, 232, 214), (255, 248, 244), 'cherry', 1, True),
    ('Rainbow Sprinkle Party', 'birthday', '29.50', 'Funfetti sponge, strawberry frosting and a generous shower of sprinkles.', (255, 226, 170), (255, 183, 205), 'sprinkles', 1, True),
    ('Red Velvet Romance', 'chocolate', '34.00', 'Red velvet layers with cream-cheese frosting and sugar blossoms.', (190, 50, 70), (255, 244, 240), 'flowers', 1, False),
    ('Spring Garden Cake', 'fruit', '33.00', 'Lemon sponge with elderflower cream and edible flowers.', (255, 244, 180), (222, 240, 214), 'flowers', 1, False),
    ('Dark Cherry Forest', 'chocolate', '36.00', 'Chocolate sponge, kirsch-free cherry filling and chocolate cream.', (96, 58, 46), (255, 235, 238), 'cherry', 1, False),
    ('Vanilla Cupcakes (box of 6)', 'minis', '14.00', 'Six vanilla cupcakes with swirled buttercream and sprinkles.', (255, 236, 200), (250, 196, 214), 'sprinkles', 1, False),
    ('Chocolate Cupcakes (box of 6)', 'minis', '15.00', 'Six chocolate cupcakes with salted caramel frosting.', (110, 65, 48), (240, 200, 150), 'chocolate', 1, False),
    ('Two-Tier Celebration Cake', 'tiers', '85.00', 'Two tiers of vanilla sponge with white frosting and pastel flowers. Serves 20.', (255, 240, 220), (255, 255, 255), 'flowers', 2, True),
    ('Three-Tier Wedding Cake', 'tiers', '140.00', 'Three tiers with berry filling and cherries on top. Serves 40.', (252, 226, 214), (255, 250, 250), 'cherry', 3, False),
]
ELEMENTS = [
    ('Strawberry', 'fruit', '🍓'), ('Cherries', 'fruit', '🍒'), ('Blueberries', 'fruit', '🫐'), ('Raspberry', 'fruit', '🍇'),
    ('Orange slice', 'fruit', '🍊'), ('Lemon', 'fruit', '🍋'), ('Peach', 'fruit', '🍑'), ('Kiwi', 'fruit', '🥝'),
    ('Candle', 'candle', '🕯️'), ('Sparkler', 'candle', '🎇'), ('Flame', 'candle', '🔥'),
    ('Chocolate bar', 'chocolate', '🍫'), ('Candy', 'chocolate', '🍬'), ('Lollipop', 'chocolate', '🍭'),
    ('Cookie', 'chocolate', '🍪'), ('Doughnut', 'chocolate', '🍩'), ('Cupcake', 'chocolate', '🧁'),
    ('Rose', 'flower', '🌹'), ('Tulip', 'flower', '🌷'), ('Blossom', 'flower', '🌸'), ('Sunflower', 'flower', '🌻'), ('Daisy', 'flower', '🌼'),
    ('Sprinkles', 'party', '✨'), ('Confetti', 'party', '🎊'), ('Balloon', 'party', '🎈'), ('Party popper', 'party', '🎉'),
    ('Gift', 'party', '🎁'), ('Crown', 'party', '👑'), ('Birthday hat', 'party', '🥳'),
    ('Heart', 'other', '❤️'), ('Star', 'other', '⭐'), ('Rainbow', 'other', '🌈'), ('Butterfly', 'other', '🦋'), ('Unicorn', 'other', '🦄'),
]


class Command(BaseCommand):
    help = 'Create demo categories, products, decoration elements and a demo customer.'

    def handle(self, *args, **options):
        cats = {}
        for name, slug, desc in CATEGORIES:
            cats[slug], _ = Category.objects.get_or_create(slug=slug, defaults={'name': name, 'description': desc})
        for name, cat, price, desc, body, frost, topping, tiers, featured in PRODUCTS:
            if Product.objects.filter(name=name).exists():
                continue
            product = Product(name=name, category=cats[cat], price=price, description=desc, is_featured=featured)
            buf = BytesIO()
            make_cake_image(BG, body, frost, topping, tiers).save(buf, 'JPEG', quality=88)
            product.image.save(f'{name.lower().replace(" ", "-").replace("(", "").replace(")", "")}.jpg', ContentFile(buf.getvalue()), save=False)
            product.save()
        for name, cat, emoji in ELEMENTS:
            DesignElement.objects.get_or_create(name=name, defaults={'category': cat, 'emoji': emoji})
        User = get_user_model()
        if not User.objects.filter(username='demo').exists():
            User.objects.create_user('demo', 'demo@example.com', 'demo12345', first_name='Demo')
        self.stdout.write(self.style.SUCCESS(
            f'Seeded {Category.objects.count()} categories, {Product.objects.count()} products, '
            f'{DesignElement.objects.count()} decoration elements. Demo customer: demo / demo12345'))
