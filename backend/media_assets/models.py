from django.db import models


class MediaFormat(models.TextChoices):
    MP4 = "mp4", "MP4"
    MOV = "mov", "MOV"
    MXF = "mxf", "MXF"
    MP3 = "mp3", "MP3"
    WAV = "wav", "WAV"
    JPG = "jpg", "JPG"
    PNG = "png", "PNG"
    OTHER = "other", "Other"


class MediaAsset(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    format = models.CharField(max_length=10, choices=MediaFormat.choices, default=MediaFormat.OTHER)
    duration = models.FloatField(null=True, blank=True, help_text="Duration in seconds")
    file_size = models.BigIntegerField(null=True, blank=True, help_text="File size in bytes")
    file_path = models.CharField(max_length=500, blank=True)
    tags = models.JSONField(default=list, blank=True)
    metadata = models.JSONField(default=dict, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["title"]),
            models.Index(fields=["format"]),
            models.Index(fields=["created_at"]),
        ]

    def __str__(self):
        return f"{self.title} ({self.format})"

    @property
    def duration_formatted(self):
        if self.duration is None:
            return None
        hours = int(self.duration // 3600)
        minutes = int((self.duration % 3600) // 60)
        seconds = int(self.duration % 60)
        if hours:
            return f"{hours:02d}:{minutes:02d}:{seconds:02d}"
        return f"{minutes:02d}:{seconds:02d}"
