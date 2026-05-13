from django_elasticsearch_dsl import Document, fields
from django_elasticsearch_dsl.registries import registry
from .models import MediaAsset


@registry.register_document
class MediaAssetDocument(Document):
    tags = fields.KeywordField(multi=True)
    metadata = fields.ObjectField()

    class Index:
        name = "media_assets"
        settings = {
            "number_of_shards": 1,
            "number_of_replicas": 0,
        }

    class Django:
        model = MediaAsset
        fields = [
            "id",
            "title",
            "description",
            "format",
            "duration",
            "file_size",
            "file_path",
            "is_active",
            "created_at",
            "updated_at",
        ]
