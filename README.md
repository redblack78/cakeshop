# Sugar & Sketch: custom cake shop

A full-stack e-commerce demo for a university Computer Science project. Customers can buy ready-made cakes, or **design their own cake**: draw on the frosting with a brush, drag decorations (strawberries, candles, flowers...) onto it, save the design, and order it. The shop is managed through Django's built-in admin panel.

Everything runs locally. No payment is processed; checkout is simulated.

## Technologies

| Part | Technology |
|---|---|
| Frontend | React 18 (Vite), React Router, plain CSS |
| Backend | Python, Django 5/6, Django REST Framework (token authentication) |
| Database | SQLite (`backend/db.sqlite3`) |
| Admin dashboard | Django Admin |

## Prerequisites

- Python 3.10 or newer
- Node.js 18 or newer (with npm)

## Installation and setup

Open **two terminals**: one for the backend, one for the frontend.

### 1. Backend (terminal 1)

```bash
cd backend

# optional but recommended: a virtual environment
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate

pip install -r requirements.txt

# create / update the database tables (Django migrations)
python manage.py migrate

# load sample categories, products (with generated images), decoration elements and a demo customer
python manage.py seed_data

# add example ratings and synthetic customers for the recommender demonstration
python manage.py seed_recommendations

# create your admin account (you will be asked for a username and password)
python manage.py createsuperuser

# start the API on http://localhost:8000
python manage.py runserver
```

The repository already includes a migrated and seeded `db.sqlite3`, so `migrate`, `seed_data` and `seed_recommendations` are safe to re-run (they do not duplicate products or ratings). To start from a completely empty database, delete `backend/db.sqlite3` and `backend/media/`, then run `migrate` and `seed_data` again.

### 2. Frontend (terminal 2)

```bash
cd frontend
npm install
npm run dev
```

## Local URLs

| What | URL |
|---|---|
| **The website** | http://localhost:5173 |
| Django Admin | http://localhost:8000/admin/ (also works at http://localhost:5173/admin/) |
| REST API root examples | http://localhost:8000/api/products/ and http://localhost:8000/api/categories/ |

The React dev server forwards `/api`, `/media` and `/admin` to Django (see `frontend/vite.config.js`), so no CORS configuration is needed. Keep both servers running.

## Accounts

- **Customer demo account:** `demo` / `demo12345` (created by `seed_data`), or register a new one on the site.
- **Admin:** the superuser you create with `createsuperuser`. Log in at `/admin/`.

## What you can do

**Customers**
- Register, log in, log out
- Browse cakes, filter by category, search by name, open product details
- Add to cart, change quantities, remove items
- Check out (simulated, no payment) and see an order confirmation
- View order history
- Use the **cake designer** and keep a list of saved designs under *My designs*

**Admin (Django Admin)**
- Add, edit and delete products (with image upload), categories and decoration elements
- Review customer product ratings and recommendation interactions
- Manage customer accounts
- View orders and change their status (the customer sees the new status in their order history)
- See customers' saved cake designs with a preview picture

## The cake designer

Open **Design a cake**. The tool has three tabs:

1. **Cake:** shape (round/square), size, flavour and frosting colour. The price updates live.
2. **Draw:** freehand drawing on the cake with several brush colours (plus a colour picker), adjustable brush size, eraser, undo and clear.
3. **Decorate:** 34 decorations in categories. Click one, or drag it onto the cake. Select a decoration on the cake to drag it, resize it, rotate it, duplicate it, bring it to front or remove it (also with the Delete key).

**Save design** stores the design; **Add to cart** saves it and puts it in the cart. Saved designs can be reopened and edited from *My designs* or from the cart. If you are not logged in when saving, your work is kept and restored after you log in.

How a design is stored (`cake_builder` app):
- `CakeDesign`: owner, name, shape, size, flavour, frosting colour, the drawing (PNG data URL) and a rendered preview image
- `PlacedElement`: one row per decoration on a design, with its position (x, y as fractions of the cake), scale and rotation
- `DesignElement`: the decoration catalogue (name, category, emoji, price), editable in the admin

The server calculates the price (size + flavour + decorations), so a customer cannot change it from the browser.

## Project structure

```
cake-shop/
├── backend/
│   ├── config/          Django settings and root URLs
│   ├── accounts/        register / login / logout / current user (token auth)
│   ├── products/        Category, Product, seed_data command
│   ├── cake_builder/    DesignElement, CakeDesign, PlacedElement
│   ├── orders/          Cart, CartItem, Order, OrderItem, checkout
│   ├── recommendations/ Hybrid recommendation engine, ratings and interaction tracking
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── pages/       Home, Shop, ProductDetail, Cart, Checkout, Orders, Designer, ...
│   │   ├── cake/        designer pieces: CakeStage, DrawingCanvas, Panels, geometry
│   │   ├── components/  Layout, ProductCard, ProtectedRoute
│   │   └── context/     Auth, Cart and Toast state
│   ├── vite.config.js
│   └── package.json
└── README.md
```

## REST API summary

All endpoints are under `/api/`. Authenticated calls send `Authorization: Token <token>`.

| Method and path | Purpose |
|---|---|
| `POST auth/register/`, `auth/login/`, `auth/logout/` · `GET auth/me/` | Accounts |
| `GET categories/` · `GET products/?category=<slug>&search=<text>&featured=1` · `GET products/<id>/` | Catalogue |
| `GET design-options/` · `GET design-elements/` | Designer options, prices and decorations |
| `GET/POST designs/` · `GET/PUT/DELETE designs/<id>/` | The customer's own saved designs |
| `GET cart/` · `POST cart/items/` · `PATCH/DELETE cart/items/<id>/` | Shopping cart (products or designs) |
| `POST orders/checkout/` · `GET orders/` · `GET orders/<id>/` | Demo checkout and order history |
| `GET recommendations/?limit=4` | Hybrid personalised recommendations (popular fallback for guests) |
| `GET recommendations/similar/<product_id>/?limit=4` | Content-based similar cakes |
| `GET/POST recommendations/ratings/` | Get rating summary / submit or update a 1–5 rating |
| `POST recommendations/events/` | Record a product view or add-to-cart event (login required) |

Validation errors come back as JSON and are shown in the interface.

## Troubleshooting

- **"Cannot reach the server" in the browser:** the Django server is not running on port 8000.
- **Images missing:** run `python manage.py seed_data` from `backend/` (product images are generated into `backend/media/`).
- **Decoration symbols look like empty boxes:** your operating system lacks a colour-emoji font. Current Windows, macOS, Linux (Noto Color Emoji) and Chrome/Edge/Firefox/Safari are fine.
- **Port already in use:** stop the other process, or run `python manage.py runserver 8001` and change the port in `frontend/vite.config.js`.

## Notes for the presentation

This is a demonstration project: `DEBUG` is on, the secret key is a placeholder and the database is SQLite. It is not meant for production use.


## Hybrid recommendation system

The `recommendations` Django app adds a hybrid recommendation feature to the shop:

- **Content-based filtering:** TF-IDF features from each product's name, category and description are compared with the customer's positive/negative preference profile.
- **Collaborative filtering:** user-based cosine similarity finds customers with overlapping preferences and predicts scores for cakes they have not rated.
- **Popularity-based filtering:** shop interactions, non-cancelled order quantities and customer ratings contribute to a popularity score. New or anonymous users receive popular/featured products.
- **Hybrid ranking:** when signals are available, the default starting weights are 55% content, 35% collaborative and 10% popularity. Missing signals are omitted and the remaining weights are re-normalised.

Customer ratings are stored in `ProductRating`; authenticated product views and add-to-cart events are stored in `ProductInteraction`. Purchases are read from the existing `Order` and `OrderItem` tables, so order records are not duplicated. Each customer can have one current rating per product and can update it from the product detail page.

For a working classroom demo, run `python manage.py seed_recommendations` after `seed_data`. This creates a starter rating profile for the normal `demo` account and several inactive synthetic customers for collaborative filtering. Synthetic accounts cannot log in. The demo customer can sign in with `demo / demo12345`, change ratings, browse products and add cakes to the cart to generate fresh signals.

Install the added ML dependencies with `pip install -r requirements.txt` from `backend/`. The recommender uses NumPy and scikit-learn.
#   c a k e s h o p  
 #   c a k e s h o p  
 