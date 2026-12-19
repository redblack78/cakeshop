import re

from rest_framework import serializers

from .models import CakeDesign, DesignElement, PlacedElement

IMAGE_PREFIX = re.compile(r'^data:image/(png|jpeg);base64,')


class DesignElementSerializer(serializers.ModelSerializer):
    class Meta:
        model = DesignElement
        fields = ['id', 'name', 'category', 'emoji', 'price']


class PlacedElementSerializer(serializers.ModelSerializer):
    x = serializers.FloatField(min_value=0, max_value=1)
    y = serializers.FloatField(min_value=0, max_value=1)
    scale = serializers.FloatField(min_value=0.3, max_value=4)
    rotation = serializers.FloatField(min_value=-360, max_value=360)
    element = serializers.PrimaryKeyRelatedField(queryset=DesignElement.objects.filter(is_active=True))
    emoji = serializers.CharField(source='element.emoji', read_only=True)

    class Meta:
        model = PlacedElement
        fields = ['element', 'emoji', 'x', 'y', 'scale', 'rotation']


class CakeDesignSerializer(serializers.ModelSerializer):
    placements = PlacedElementSerializer(many=True, required=False)
    price = serializers.DecimalField(max_digits=7, decimal_places=2, read_only=True)

    class Meta:
        model = CakeDesign
        fields = ['id', 'name', 'shape', 'size', 'flavor', 'frosting_color', 'special_instructions',
                  'drawing_data', 'preview_image', 'placements', 'price', 'created_at', 'updated_at']

    def validate_frosting_color(self, value):
        if not re.fullmatch(r'#[0-9a-fA-F]{6}', value):
            raise serializers.ValidationError('Use a hex colour like #FFC8DD.')
        return value

    def _validate_image(self, value):
        if value and not IMAGE_PREFIX.match(value):
            raise serializers.ValidationError('Must be a PNG or JPEG data URL.')
        return value

    validate_drawing_data = _validate_image
    validate_preview_image = _validate_image

    def validate_placements(self, value):
        if len(value) > 60:
            raise serializers.ValidationError('A cake can hold at most 60 decorations.')
        return value

    def _save_placements(self, design, placements):
        design.placements.all().delete()
        PlacedElement.objects.bulk_create(
            PlacedElement(design=design, z_order=i, **p) for i, p in enumerate(placements)
        )

    def create(self, validated_data):
        placements = validated_data.pop('placements', [])
        design = CakeDesign.objects.create(user=self.context['request'].user, **validated_data)
        self._save_placements(design, placements)
        return design

    def update(self, instance, validated_data):
        placements = validated_data.pop('placements', None)
        for key, val in validated_data.items():
            setattr(instance, key, val)
        instance.save()
        if placements is not None:
            self._save_placements(instance, placements)
        return instance


class CakeDesignListSerializer(serializers.ModelSerializer):
    """Lighter version for lists: leaves out the (large) raw drawing."""
    price = serializers.DecimalField(max_digits=7, decimal_places=2, read_only=True)

    class Meta:
        model = CakeDesign
        fields = ['id', 'name', 'shape', 'size', 'flavor', 'preview_image', 'price', 'updated_at']
