from rest_framework import serializers
from .models import MediaAsset


class MediaAssetSerializer(serializers.ModelSerializer):
    duration_formatted = serializers.ReadOnlyField()

    class Meta:
        model = MediaAsset
        fields = [
            "id",
            "title",
            "description",
            "format",
            "duration",
            "duration_formatted",
            "file_size",
            "file_path",
            "tags",
            "metadata",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class MediaAssetCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = MediaAsset
        fields = [
            "title",
            "description",
            "format",
            "duration",
            "file_size",
            "file_path",
            "tags",
            "metadata",
        ]

    def validate_tags(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("Tags must be a list of strings.")
        return [str(tag).lower().strip() for tag in value]


class MediaAssetSearchSerializer(serializers.Serializer):
    """Used only for Swagger docs on the search endpoint."""
    q = serializers.CharField(required=False, help_text="Full-text search query")
    format = serializers.ChoiceField(
        choices=["mp4", "mov", "mxf", "mp3", "wav", "jpg", "png", "other"],
        required=False,
        help_text="Filter by media format",
    )
    tags = serializers.CharField(required=False, help_text="Comma-separated tag list")
    ordering = serializers.CharField(required=False, help_text="Field to sort by (prefix - for descending)")
