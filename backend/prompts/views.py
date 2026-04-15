import json
import datetime

import jwt
import redis
from django.conf import settings
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth import authenticate
from django.contrib.auth.models import User

from .models import Prompt, Tag

# ---------------------------------------------------------------------------
# Redis client with local memory fallback
# ---------------------------------------------------------------------------
if settings.REDIS_HOST:
    redis_client = redis.Redis(
        host=settings.REDIS_HOST,
        port=settings.REDIS_PORT,
        db=0,
        decode_responses=True,
    )
    HAS_REDIS = True
else:
    # Minimal mock for local execution
    class MockRedis:
        def __init__(self):
            self._storage = {}
        def get(self, key):
            return self._storage.get(str(key), 0)
        def incr(self, key):
            val = int(self._storage.get(str(key), 0)) + 1
            self._storage[str(key)] = val
            return val
    redis_client = MockRedis()
    HAS_REDIS = False

# ---------------------------------------------------------------------------
# JWT Helpers
# ---------------------------------------------------------------------------

def _generate_access_token(user: User) -> str:
    payload = {
        'user_id': user.id,
        'username': user.username,
        'exp': datetime.datetime.utcnow() + datetime.timedelta(
            minutes=settings.JWT_ACCESS_TOKEN_LIFETIME_MINUTES
        ),
        'iat': datetime.datetime.utcnow(),
        'type': 'access',
    }
    return jwt.encode(payload, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)


def _generate_refresh_token(user: User) -> str:
    payload = {
        'user_id': user.id,
        'username': user.username,
        'exp': datetime.datetime.utcnow() + datetime.timedelta(
            days=settings.JWT_REFRESH_TOKEN_LIFETIME_DAYS
        ),
        'iat': datetime.datetime.utcnow(),
        'type': 'refresh',
    }
    return jwt.encode(payload, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)


def _verify_token(token: str, token_type: str = 'access'):
    """Verify and decode a JWT token. Returns payload dict or None."""
    try:
        payload = jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
        if payload.get('type') != token_type:
            return None
        return payload
    except (jwt.ExpiredSignatureError, jwt.InvalidTokenError):
        return None


def _get_authenticated_user(request):
    """Extract and verify the Bearer token from the Authorization header."""
    auth_header = request.META.get('HTTP_AUTHORIZATION', '')
    if not auth_header.startswith('Bearer '):
        return None
    token = auth_header[7:]
    payload = _verify_token(token, 'access')
    if payload is None:
        return None
    try:
        return User.objects.get(id=payload['user_id'])
    except User.DoesNotExist:
        return None


# ---------------------------------------------------------------------------
# Serialisers (manual)
# ---------------------------------------------------------------------------

def _serialize_prompt(prompt: Prompt, view_count: int = 0) -> dict:
    return {
        'id': prompt.id,
        'title': prompt.title,
        'content': prompt.content,
        'complexity': prompt.complexity,
        'tags': list(prompt.tags.values_list('name', flat=True)),
        'created_at': prompt.created_at.isoformat(),
        'view_count': view_count,
    }


# ---------------------------------------------------------------------------
# Prompt views
# ---------------------------------------------------------------------------

@csrf_exempt
def prompt_list(request):
    """
    GET  /prompts/       → list all prompts (optional ?tag= filter)
    POST /prompts/       → create a prompt (JWT required)
    """
    if request.method == 'GET':
        prompts = Prompt.objects.all()

        # Tag filtering
        tag_name = request.GET.get('tag')
        if tag_name:
            prompts = prompts.filter(tags__name__iexact=tag_name)

        data = []
        for p in prompts:
            try:
                view_count = int(redis_client.get(f'prompt:view:{p.id}') or 0)
            except Exception:
                view_count = 0
            data.append(_serialize_prompt(p, view_count))

        return JsonResponse(data, safe=False)

    elif request.method == 'POST':
        # JWT authentication required for POST
        user = _get_authenticated_user(request)
        if user is None:
            return JsonResponse(
                {'error': 'Authentication required. Provide a valid Bearer token.'},
                status=401,
            )

        try:
            body = json.loads(request.body)
        except json.JSONDecodeError:
            return JsonResponse({'error': 'Invalid JSON body'}, status=400)

        # Validate required fields
        title = body.get('title', '').strip()
        content = body.get('content', '').strip()
        complexity = body.get('complexity')

        errors = {}
        if not title or len(title) < 3:
            errors['title'] = 'Title is required and must be at least 3 characters.'
        if not content or len(content) < 20:
            errors['content'] = 'Content is required and must be at least 20 characters.'
        if complexity is None:
            errors['complexity'] = 'Complexity is required.'
        else:
            try:
                complexity = int(complexity)
                if not (1 <= complexity <= 10):
                    errors['complexity'] = 'Complexity must be between 1 and 10.'
            except (ValueError, TypeError):
                errors['complexity'] = 'Complexity must be a number between 1 and 10.'

        if errors:
            return JsonResponse({'errors': errors}, status=400)

        prompt = Prompt.objects.create(
            title=title,
            content=content,
            complexity=complexity,
        )

        # Handle tags
        tag_names = body.get('tags', [])
        if isinstance(tag_names, list):
            for tag_name in tag_names:
                tag_name = str(tag_name).strip().lower()
                if tag_name:
                    tag, _ = Tag.objects.get_or_create(name=tag_name)
                    prompt.tags.add(tag)

        return JsonResponse(_serialize_prompt(prompt), status=201)

    return JsonResponse({'error': 'Method not allowed'}, status=405)


@csrf_exempt
def prompt_detail(request, prompt_id: int):
    """
    GET /prompts/<id>/  → get single prompt + increment Redis view count
    """
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        prompt = Prompt.objects.get(id=prompt_id)
    except Prompt.DoesNotExist:
        return JsonResponse({'error': 'Prompt not found'}, status=404)

    # Increment view_count
    try:
        redis_key = f'prompt:view:{prompt_id}'
        view_count = redis_client.incr(redis_key)
    except Exception:
        view_count = 0

    return JsonResponse(_serialize_prompt(prompt, view_count))


# ---------------------------------------------------------------------------
# Auth views
# ---------------------------------------------------------------------------

@csrf_exempt
def auth_login(request):
    """
    POST /auth/login/  → accepts {username, password} → returns {access, refresh}
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        body = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON body'}, status=400)

    username = body.get('username', '')
    password = body.get('password', '')

    if not username or not password:
        return JsonResponse(
            {'error': 'Username and password are required.'},
            status=400,
        )

    user = authenticate(username=username, password=password)
    if user is None:
        return JsonResponse({'error': 'Invalid credentials.'}, status=401)

    access = _generate_access_token(user)
    refresh = _generate_refresh_token(user)

    return JsonResponse({
        'access': access,
        'refresh': refresh,
        'username': user.username,
    })


@csrf_exempt
def auth_refresh(request):
    """
    POST /auth/refresh/  → accepts {refresh} → returns new {access}
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        body = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON body'}, status=400)

    refresh_token = body.get('refresh', '')
    payload = _verify_token(refresh_token, 'refresh')

    if payload is None:
        return JsonResponse({'error': 'Invalid or expired refresh token.'}, status=401)

    try:
        user = User.objects.get(id=payload['user_id'])
    except User.DoesNotExist:
        return JsonResponse({'error': 'User not found.'}, status=401)

    new_access = _generate_access_token(user)
    return JsonResponse({'access': new_access})
