"""Hybrid recommendation engine for the Sugar & Sketch cake shop.

The engine combines:
- Content-based similarity from product name/category/description (TF-IDF).
- User-based collaborative filtering from ratings and implicit behaviour.
- Popularity from non-cancelled orders, add-to-cart events, views, and ratings.

All scores are normalised to 0..1 before the final weighted blend.
"""
from collections import defaultdict
import math

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from orders.models import OrderItem
from products.models import Product

from .models import ProductInteraction, ProductRating


DEFAULT_WEIGHTS = {'content': 0.55, 'collaborative': 0.35, 'popularity': 0.10}
EVENT_PREFERENCE = {
    ProductInteraction.VIEW: (3.4, 1.0),
    ProductInteraction.ADD_TO_CART: (4.2, 2.0),
}


def _products_and_text():
    products = list(Product.objects.filter(is_available=True).select_related('category'))
    if not products:
        return [], None, None
    documents = [
        ' '.join([
            product.name,
            product.category.name,
            product.category.description,
            product.description,
        ])
        for product in products
    ]
    vectorizer = TfidfVectorizer(stop_words='english', ngram_range=(1, 2),
                                 min_df=1, max_features=5000)
    matrix = vectorizer.fit_transform(documents)
    return products, vectorizer, matrix


def _load_behaviour(product_ids):
    """Return preference map, per-user known product sets, and popularity counts."""
    ratings = list(ProductRating.objects.filter(product_id__in=product_ids)
                   .values('user_id', 'product_id', 'score'))
    explicit_rating_keys = {(row['user_id'], row['product_id']) for row in ratings}
    events = list(ProductInteraction.objects.filter(product_id__in=product_ids)
                  .values('user_id', 'product_id', 'event_type'))
    purchases = list(
        OrderItem.objects.filter(product_id__in=product_ids)
        .exclude(order__status='cancelled')
        .values('order__user_id', 'product_id', 'quantity')
    )

    # Explicit ratings take precedence over implicit signals for the same user/product.
    preference = {}
    for row in ratings:
        preference[(row['user_id'], row['product_id'])] = float(row['score'])

    event_totals = defaultdict(lambda: [0.0, 0.0])
    event_popularity = defaultdict(float)
    for row in events:
        value, weight = EVENT_PREFERENCE[row['event_type']]
        key = (row['user_id'], row['product_id'])
        event_totals[key][0] += value * weight
        event_totals[key][1] += weight
        event_popularity[row['product_id']] += 0.25 if row['event_type'] == ProductInteraction.VIEW else 2.0

    for key, (weighted_score, total_weight) in event_totals.items():
        if key not in preference and total_weight:
            preference[key] = weighted_score / total_weight

    purchase_popularity = defaultdict(float)
    for row in purchases:
        key = (row['order__user_id'], row['product_id'])
        # A purchase is a strong implicit positive signal (5/5).
        if key not in explicit_rating_keys:
            preference[key] = 5.0
        purchase_popularity[row['product_id']] += max(1, int(row['quantity'])) * 4.0

    rating_stats = defaultdict(lambda: [0.0, 0])
    for row in ratings:
        rating_stats[row['product_id']][0] += float(row['score'])
        rating_stats[row['product_id']][1] += 1

    popularity_raw = {}
    for product_id in product_ids:
        sales = purchase_popularity[product_id]
        activity = event_popularity[product_id]
        total_score, count = rating_stats[product_id]
        avg_rating = (total_score / count) if count else 0.0
        # Log dampening prevents one very popular product dominating all results.
        popularity_raw[product_id] = (
            math.log1p(sales + activity)
            + (0.25 * math.log1p(count) * (avg_rating / 5.0 if count else 0.0))
        )

    user_preferences = defaultdict(dict)
    for (user_id, product_id), value in preference.items():
        user_preferences[user_id][product_id] = value
    return user_preferences, popularity_raw, rating_stats


def _normalise(values):
    if not values:
        return {}
    low, high = min(values.values()), max(values.values())
    if high - low < 1e-12:
        return {key: (1.0 if high > 0 else 0.0) for key in values}
    return {key: (value - low) / (high - low) for key, value in values.items()}


def _cosine_user_similarity(left, right):
    common = set(left).intersection(right)
    if not common:
        return 0.0
    left_mean = float(np.mean([left[item] for item in common]))
    right_mean = float(np.mean([right[item] for item in common]))
    a = np.array([left[item] - left_mean for item in common], dtype=float)
    b = np.array([right[item] - right_mean for item in common], dtype=float)
    denominator = float(np.linalg.norm(a) * np.linalg.norm(b))
    if denominator > 1e-10:
        return max(0.0, float(np.dot(a, b) / denominator))
    # With one shared product (or constant ratings), use rating closeness as a
    # conservative fallback because centred cosine is undefined in that case.
    differences = [abs(left[item] - right[item]) for item in common]
    return max(0.0, 1.0 - (float(np.mean(differences)) / 4.0))


def _collaborative_predictions(user_id, user_preferences, candidate_ids):
    target = user_preferences.get(user_id, {})
    if not target:
        return {}
    target_mean = float(np.mean(list(target.values())))
    neighbours = []
    for other_id, other_preferences in user_preferences.items():
        if other_id == user_id:
            continue
        similarity = _cosine_user_similarity(target, other_preferences)
        if similarity > 0.01:
            neighbours.append((other_id, similarity, other_preferences))
    predictions = {}
    for product_id in candidate_ids:
        weighted_deviation = 0.0
        weight_total = 0.0
        for _other_id, similarity, other_preferences in neighbours:
            if product_id not in other_preferences:
                continue
            other_mean = float(np.mean(list(other_preferences.values())))
            weighted_deviation += similarity * (other_preferences[product_id] - other_mean)
            weight_total += similarity
        if weight_total:
            predicted = target_mean + (weighted_deviation / weight_total)
            predictions[product_id] = float(np.clip(predicted, 1.0, 5.0)) / 5.0
    return predictions


def _content_scores(user_id, products, matrix, user_preferences):
    preferences = user_preferences.get(user_id, {})
    if not preferences:
        return {}
    index_by_id = {product.id: index for index, product in enumerate(products)}
    profile = np.zeros((1, matrix.shape[1]), dtype=float)
    total_abs_weight = 0.0
    for product_id, preference_score in preferences.items():
        index = index_by_id.get(product_id)
        if index is None:
            continue
        # 3/5 is neutral; high scores create a positive profile and low scores
        # subtract from it. Implicit views/add-to-cart/purchases are positive.
        weight = (preference_score - 3.0) / 2.0
        if abs(weight) < 0.05:
            continue
        profile += matrix[index].toarray() * weight
        total_abs_weight += abs(weight)
    if total_abs_weight == 0 or np.linalg.norm(profile) < 1e-10:
        return {}
    scores = cosine_similarity(profile, matrix).ravel()
    return {product.id: float(np.clip((scores[index] + 1.0) / 2.0, 0.0, 1.0))
            for index, product in enumerate(products)}


def _popularity_scores(products, popularity_raw):
    raw = {product.id: popularity_raw.get(product.id, 0.0) for product in products}
    normalised = _normalise(raw)
    if not any(raw.values()):
        # Cold-start fallback: featured products first, then newest products.
        featured = {product.id: (1.0 if product.is_featured else 0.0) for product in products}
        return featured
    return normalised


def get_recommendations(user=None, limit=4):
    products, _vectorizer, matrix = _products_and_text()
    if not products:
        return [], {'strategy': 'popular', 'cold_start': True}

    product_ids = [product.id for product in products]
    user_preferences, popularity_raw, _rating_stats = _load_behaviour(product_ids)
    popularity = _popularity_scores(products, popularity_raw)
    user_id = user.id if user is not None and user.is_authenticated else None

    if user_id is None:
        ranked = sorted(products, key=lambda p: (popularity.get(p.id, 0.0), p.is_featured, p.created_at), reverse=True)
        return [(product, round(float(popularity.get(product.id, 0.0)), 4),
                 'Popular with customers' if popularity_raw.get(product.id, 0) else 'Featured cake')
                for product in ranked[:limit]], {'strategy': 'popular', 'cold_start': True}

    content = _content_scores(user_id, products, matrix, user_preferences)
    seen_rated_ids = set(ProductRating.objects.filter(user_id=user_id).values_list('product_id', flat=True))
    purchased_ids = set(OrderItem.objects.filter(order__user_id=user_id, product_id__in=product_ids)
                        .exclude(order__status='cancelled').values_list('product_id', flat=True))
    excluded_ids = seen_rated_ids | purchased_ids
    candidates = [product for product in products if product.id not in excluded_ids]
    candidate_ids = [product.id for product in candidates]
    collaborative = _collaborative_predictions(user_id, user_preferences, candidate_ids)

    scores = []
    has_history = bool(user_preferences.get(user_id))
    for product in candidates:
        components = {'popularity': popularity.get(product.id, 0.0)}
        weights = {'popularity': DEFAULT_WEIGHTS['popularity']}
        if content:
            components['content'] = content.get(product.id, 0.0)
            weights['content'] = DEFAULT_WEIGHTS['content']
        if product.id in collaborative:
            components['collaborative'] = collaborative[product.id]
            weights['collaborative'] = DEFAULT_WEIGHTS['collaborative']
        denominator = sum(weights.values()) or 1.0
        final_score = sum(components[key] * weights[key] for key in components) / denominator
        strongest = max(components, key=components.get)
        reasons = {
            'content': 'Similar to cakes you have liked or explored',
            'collaborative': 'Customers with similar preferences liked this cake',
            'popularity': 'Popular with customers',
        }
        scores.append((product, round(float(final_score), 4), reasons[strongest]))

    scores.sort(key=lambda item: (item[1], item[0].is_featured, item[0].created_at), reverse=True)
    strategy = 'hybrid' if content and collaborative else ('content_based' if content else ('collaborative' if collaborative else 'popular'))
    return scores[:limit], {'strategy': strategy, 'cold_start': not has_history}


def get_similar_products(product_id, limit=4):
    products, _vectorizer, matrix = _products_and_text()
    index_by_id = {product.id: index for index, product in enumerate(products)}
    target_index = index_by_id.get(int(product_id))
    if target_index is None:
        return []
    similarities = cosine_similarity(matrix[target_index], matrix).ravel()
    ranked = []
    for index, product in enumerate(products):
        if product.id == int(product_id):
            continue
        ranked.append((product, round(float(similarities[index]), 4),
                       'Similar in cake category, name, or description'))
    ranked.sort(key=lambda item: item[1], reverse=True)
    return ranked[:limit]
