from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from drf_spectacular.utils import extend_schema, OpenApiParameter
from elasticsearch_dsl import Q
from django.db.models import Q as DQ

from .models import MediaAsset
from .serializers import MediaAssetSerializer, MediaAssetCreateSerializer, MediaAssetSearchSerializer
from .documents import MediaAssetDocument


class MediaAssetViewSet(viewsets.ModelViewSet):
    """
    ViewSet for ingesting, tagging, and retrieving media file metadata.

    list:        GET  /api/assets/
    retrieve:    GET  /api/assets/{id}/
    create:      POST /api/assets/
    update:      PUT  /api/assets/{id}/
    partial_update: PATCH /api/assets/{id}/
    destroy:     DELETE /api/assets/{id}/
    search:      GET  /api/assets/search/?q=...
    """

    queryset = MediaAsset.objects.filter(is_active=True)
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.OrderingFilter]
    ordering_fields = ["title", "created_at", "duration", "file_size"]
    ordering = ["-created_at"]

    def get_serializer_class(self):
        if self.action in ["create", "update", "partial_update"]:
            return MediaAssetCreateSerializer
        return MediaAssetSerializer

    @extend_schema(
        parameters=[
            OpenApiParameter("q", str, description="Full-text search across title, description, tags"),
            OpenApiParameter("format", str, description="Filter by format: mp4, mov, mxf, mp3, wav, jpg, png"),
            OpenApiParameter("tags", str, description="Comma-separated tags to filter by"),
            OpenApiParameter("ordering", str, description="Sort field (prefix - for descending, e.g. -created_at)"),
        ],
        responses={200: MediaAssetSerializer(many=True)},
        summary="Full-text search and filter media assets via Elasticsearch",
    )
    @action(detail=False, methods=["get"], url_path="search")
    def search(self, request):
        query = request.query_params.get("q", "").strip()
        format_filter = request.query_params.get("format", "").strip()
        tags_filter = request.query_params.get("tags", "").strip()
        ordering = request.query_params.get("ordering", "-created_at").strip()

        # Build Elasticsearch query
        search = MediaAssetDocument.search().filter("term", is_active=True)

        if query:
            search = search.query(
                Q("multi_match", query=query, fields=["title^3", "description", "tags"])
            )

        if format_filter:
            search = search.filter("term", format=format_filter)

        if tags_filter:
            for tag in tags_filter.split(","):
                search = search.filter("term", tags=tag.strip().lower())

        # Ordering
        order_field = ordering.lstrip("-")
        order_dir = "desc" if ordering.startswith("-") else "asc"
        search = search.sort({order_field: {"order": order_dir}})

        # Execute
        response = search.execute()
        ids = [hit.id for hit in response]

        # Fetch from DB in order
        preserved_order = {id_: idx for idx, id_ in enumerate(ids)}
        assets = MediaAsset.objects.filter(id__in=ids)
        assets = sorted(assets, key=lambda a: preserved_order.get(a.id, 0))

        serializer = MediaAssetSerializer(assets, many=True)
        return Response({
            "count": len(assets),
            "results": serializer.data,
        })

    @extend_schema(
        request=MediaAssetCreateSerializer,
        responses={201: MediaAssetSerializer},
        summary="Ingest a new media asset with metadata",
    )
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        asset = serializer.save()
        return Response(MediaAssetSerializer(asset).data, status=status.HTTP_201_CREATED)

    @extend_schema(
        responses={200: MediaAssetSerializer(many=True)},
        summary="List all active media assets",
    )
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)
