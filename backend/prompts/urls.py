from django.urls import path
from . import views

urlpatterns = [
    path('prompts/', views.prompt_list, name='prompt_list'),
    path('prompts/<int:prompt_id>/', views.prompt_detail, name='prompt_detail'),
    path('auth/login/', views.auth_login, name='auth_login'),
    path('auth/refresh/', views.auth_refresh, name='auth_refresh'),
]
