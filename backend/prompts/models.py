from django.db import models


class Tag(models.Model):
    """Tag model for categorizing prompts."""
    id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=100, unique=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name


class Prompt(models.Model):
    """AI Prompt model storing prompt templates."""
    id = models.AutoField(primary_key=True)
    title = models.CharField(max_length=200)
    content = models.TextField()
    complexity = models.IntegerField(
        choices=[(i, str(i)) for i in range(1, 11)],
        help_text="Complexity level from 1 (simple) to 10 (expert)"
    )
    tags = models.ManyToManyField(Tag, related_name='prompts', blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title
