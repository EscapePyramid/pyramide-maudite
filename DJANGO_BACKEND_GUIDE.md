# Guide Backend Django - La Pyramide Maudite

## Architecture Django Complète

### 1. Structure du Projet

\`\`\`
pyramide_maudite/
├── manage.py
├── requirements.txt
├── pyramide_maudite/
│   ├── __init__.py
│   ├── settings.py
│   ├── urls.py
│   ├── asgi.py
│   └── wsgi.py
├── game/
│   ├── __init__.py
│   ├── models.py
│   ├── views.py
│   ├── serializers.py
│   ├── urls.py
│   ├── consumers.py (WebSocket)
│   └── routing.py
└── static/
    └── frontend/ (votre app Next.js compilée)
\`\`\`

### 2. Installation et Configuration

#### requirements.txt
\`\`\`
Django==4.2.7
djangorestframework==3.14.0
django-cors-headers==4.3.0
channels==4.0.0
channels-redis==4.1.0
daphne==4.0.0
python-dotenv==1.0.0
psycopg2-binary==2.9.9
\`\`\`

#### settings.py - Configuration Essentielle

\`\`\`python
import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent.parent
SECRET_KEY = os.getenv('DJANGO_SECRET_KEY', 'votre-clé-secrète-dev')
DEBUG = os.getenv('DEBUG', 'True') == 'True'

ALLOWED_HOSTS = ['localhost', '127.0.0.1', 'votre-domaine.com']

INSTALLED_APPS = [
    'daphne',  # Pour WebSocket
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'rest_framework',
    'corsheaders',
    'channels',
    'game',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

# CORS Configuration
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
CORS_ALLOW_CREDENTIALS = True

# Channels Configuration (WebSocket)
ASGI_APPLICATION = 'pyramide_maudite.asgi.application'
CHANNEL_LAYERS = {
    'default': {
        'BACKEND': 'channels_redis.core.RedisChannelLayer',
        'CONFIG': {
            "hosts": [('127.0.0.1', 6379)],
        },
    },
}

# Database
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': os.getenv('DB_NAME', 'pyramide_db'),
        'USER': os.getenv('DB_USER', 'postgres'),
        'PASSWORD': os.getenv('DB_PASSWORD', ''),
        'HOST': os.getenv('DB_HOST', 'localhost'),
        'PORT': os.getenv('DB_PORT', '5432'),
    }
}

# REST Framework
REST_FRAMEWORK = {
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.AllowAny',
    ],
    'DEFAULT_RENDERER_CLASSES': [
        'rest_framework.renderers.JSONRenderer',
    ],
}

# Security Settings
SESSION_COOKIE_HTTPONLY = True
CSRF_COOKIE_HTTPONLY = True
SECURE_BROWSER_XSS_FILTER = True
X_FRAME_OPTIONS = 'DENY'

# En production, activez ces paramètres:
# SECURE_SSL_REDIRECT = True
# SESSION_COOKIE_SECURE = True
# CSRF_COOKIE_SECURE = True
\`\`\`

### 3. Models (game/models.py)

\`\`\`python
from django.db import models
from django.utils import timezone
import uuid

class Floor(models.Model):
    """Représente un étage de la pyramide"""
    number = models.IntegerField(unique=True)
    name = models.CharField(max_length=100)
    qr_code = models.CharField(max_length=50, unique=True)
    description = models.TextField()
    
    class Meta:
        ordering = ['number']
    
    def __str__(self):
        return f"Étage {self.number}: {self.name}"

class Enigma(models.Model):
    """Représente une énigme"""
    floor = models.ForeignKey(Floor, on_delete=models.CASCADE, related_name='enigmas')
    order = models.IntegerField()
    question = models.TextField()
    answer = models.CharField(max_length=200)
    hint = models.TextField(blank=True, null=True)
    explanation = models.TextField()
    educational_note = models.TextField(blank=True, null=True)
    
    class Meta:
        ordering = ['floor', 'order']
        unique_together = ['floor', 'order']
    
    def __str__(self):
        return f"Énigme {self.order} - {self.floor.name}"
    
    def check_answer(self, user_answer):
        """Vérifie si la réponse est correcte (insensible à la casse)"""
        return user_answer.strip().lower() == self.answer.strip().lower()

class Game(models.Model):
    """Représente une partie"""
    STATUS_CHOICES = [
        ('waiting', 'En attente'),
        ('playing', 'En cours'),
        ('completed', 'Terminée'),
        ('failed', 'Échouée'),
    ]
    
    code = models.CharField(max_length=6, unique=True, default=uuid.uuid4)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='waiting')
    created_at = models.DateTimeField(auto_now_add=True)
    started_at = models.DateTimeField(null=True, blank=True)
    ended_at = models.DateTimeField(null=True, blank=True)
    time_limit = models.IntegerField(default=2400)  # 40 minutes en secondes
    current_floor = models.ForeignKey(Floor, on_delete=models.SET_NULL, null=True)
    
    def __str__(self):
        return f"Partie {self.code} - {self.status}"
    
    def start_game(self):
        """Démarre la partie"""
        self.status = 'playing'
        self.started_at = timezone.now()
        self.save()
    
    def end_game(self, success=True):
        """Termine la partie"""
        self.status = 'completed' if success else 'failed'
        self.ended_at = timezone.now()
        self.save()
    
    def get_time_remaining(self):
        """Calcule le temps restant en secondes"""
        if not self.started_at or self.status != 'playing':
            return self.time_limit
        
        elapsed = (timezone.now() - self.started_at).total_seconds()
        remaining = self.time_limit - elapsed
        return max(0, int(remaining))

class Player(models.Model):
    """Représente un joueur"""
    game = models.ForeignKey(Game, on_delete=models.CASCADE, related_name='players')
    name = models.CharField(max_length=100)
    score = models.IntegerField(default=0)
    is_online = models.BooleanField(default=True)
    joined_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ['game', 'name']
    
    def __str__(self):
        return f"{self.name} - {self.game.code}"

class GameProgress(models.Model):
    """Suivi de la progression d'une partie"""
    game = models.ForeignKey(Game, on_delete=models.CASCADE, related_name='progress')
    floor = models.ForeignKey(Floor, on_delete=models.CASCADE)
    is_unlocked = models.BooleanField(default=False)
    unlocked_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        unique_together = ['game', 'floor']
    
    def unlock(self):
        """Débloque un étage"""
        self.is_unlocked = True
        self.unlocked_at = timezone.now()
        self.save()

class EnigmaAttempt(models.Model):
    """Enregistre les tentatives de résolution d'énigmes"""
    game = models.ForeignKey(Game, on_delete=models.CASCADE, related_name='attempts')
    player = models.ForeignKey(Player, on_delete=models.CASCADE)
    enigma = models.ForeignKey(Enigma, on_delete=models.CASCADE)
    answer_given = models.CharField(max_length=200)
    is_correct = models.BooleanField()
    attempted_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        status = "✓" if self.is_correct else "✗"
        return f"{status} {self.player.name} - Énigme {self.enigma.order}"
\`\`\`

### 4. Serializers (game/serializers.py)

\`\`\`python
from rest_framework import serializers
from .models import Game, Player, Floor, Enigma, GameProgress, EnigmaAttempt

class FloorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Floor
        fields = ['id', 'number', 'name', 'qr_code', 'description']

class EnigmaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Enigma
        fields = ['id', 'floor', 'order', 'question', 'hint', 'educational_note']
        # Ne pas exposer 'answer' et 'explanation' avant validation

class EnigmaDetailSerializer(serializers.ModelSerializer):
    """Utilisé après validation de la réponse"""
    class Meta:
        model = Enigma
        fields = '__all__'

class PlayerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Player
        fields = ['id', 'name', 'score', 'is_online', 'joined_at']

class GameProgressSerializer(serializers.ModelSerializer):
    floor = FloorSerializer(read_only=True)
    
    class Meta:
        model = GameProgress
        fields = ['floor', 'is_unlocked', 'unlocked_at']

class GameSerializer(serializers.ModelSerializer):
    players = PlayerSerializer(many=True, read_only=True)
    progress = GameProgressSerializer(many=True, read_only=True)
    time_remaining = serializers.SerializerMethodField()
    
    class Meta:
        model = Game
        fields = ['code', 'status', 'created_at', 'started_at', 'time_limit', 
                  'current_floor', 'players', 'progress', 'time_remaining']
    
    def get_time_remaining(self, obj):
        return obj.get_time_remaining()

class EnigmaAttemptSerializer(serializers.ModelSerializer):
    class Meta:
        model = EnigmaAttempt
        fields = ['enigma', 'answer_given', 'is_correct', 'attempted_at']
\`\`\`

### 5. Views API (game/views.py)

\`\`\`python
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .models import Game, Player, Floor, Enigma, GameProgress, EnigmaAttempt
from .serializers import (
    GameSerializer, PlayerSerializer, FloorSerializer, 
    EnigmaSerializer, EnigmaDetailSerializer
)
import random
import string

class GameViewSet(viewsets.ModelViewSet):
    queryset = Game.objects.all()
    serializer_class = GameSerializer
    lookup_field = 'code'
    
    @action(detail=False, methods=['post'])
    def create_game(self, request):
        """Crée une nouvelle partie"""
        # Générer un code unique
        code = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
        while Game.objects.filter(code=code).exists():
            code = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
        
        # Créer la partie
        game = Game.objects.create(code=code)
        
        # Initialiser la progression (étage 1 débloqué)
        floors = Floor.objects.all()
        for floor in floors:
            GameProgress.objects.create(
                game=game,
                floor=floor,
                is_unlocked=(floor.number == 1)
            )
        
        # Créer le joueur créateur
        player_name = request.data.get('player_name', 'Joueur')
        Player.objects.create(game=game, name=player_name)
        
        serializer = self.get_serializer(game)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    
    @action(detail=True, methods=['post'])
    def join_game(self, request, code=None):
        """Rejoindre une partie existante"""
        game = self.get_object()
        
        if game.status != 'waiting':
            return Response(
                {'error': 'La partie a déjà commencé'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        player_name = request.data.get('player_name')
        if not player_name:
            return Response(
                {'error': 'Nom du joueur requis'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Vérifier si le nom est déjà pris
        if Player.objects.filter(game=game, name=player_name).exists():
            return Response(
                {'error': 'Ce nom est déjà pris'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        player = Player.objects.create(game=game, name=player_name)
        return Response(PlayerSerializer(player).data, status=status.HTTP_201_CREATED)
    
    @action(detail=True, methods=['post'])
    def start_game(self, request, code=None):
        """Démarre la partie"""
        game = self.get_object()
        game.start_game()
        return Response(self.get_serializer(game).data)
    
    @action(detail=True, methods=['post'])
    def unlock_floor(self, request, code=None):
        """Débloque un étage avec un QR code"""
        game = self.get_object()
        qr_code = request.data.get('qr_code', '').upper()
        
        try:
            floor = Floor.objects.get(qr_code=qr_code)
            progress = GameProgress.objects.get(game=game, floor=floor)
            
            if progress.is_unlocked:
                return Response(
                    {'message': 'Étage déjà débloqué'},
                    status=status.HTTP_200_OK
                )
            
            progress.unlock()
            return Response(
                {'message': f'Étage {floor.number} débloqué !'},
                status=status.HTTP_200_OK
            )
        except Floor.DoesNotExist:
            return Response(
                {'error': 'QR code invalide'},
                status=status.HTTP_400_BAD_REQUEST
            )

class EnigmaViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Enigma.objects.all()
    serializer_class = EnigmaSerializer
    
    @action(detail=False, methods=['get'])
    def by_floor(self, request):
        """Récupère les énigmes d'un étage"""
        floor_id = request.query_params.get('floor_id')
        if not floor_id:
            return Response(
                {'error': 'floor_id requis'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        enigmas = Enigma.objects.filter(floor_id=floor_id)
        serializer = self.get_serializer(enigmas, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def check_answer(self, request, pk=None):
        """Vérifie la réponse à une énigme"""
        enigma = self.get_object()
        game_code = request.data.get('game_code')
        player_name = request.data.get('player_name')
        answer = request.data.get('answer', '')
        
        # Récupérer la partie et le joueur
        game = get_object_or_404(Game, code=game_code)
        player = get_object_or_404(Player, game=game, name=player_name)
        
        # Vérifier la réponse
        is_correct = enigma.check_answer(answer)
        
        # Enregistrer la tentative
        EnigmaAttempt.objects.create(
            game=game,
            player=player,
            enigma=enigma,
            answer_given=answer,
            is_correct=is_correct
        )
        
        # Mettre à jour le score si correct
        if is_correct:
            player.score += 10
            player.save()
        
        # Retourner la réponse complète si correcte
        if is_correct:
            serializer = EnigmaDetailSerializer(enigma)
            return Response({
                'correct': True,
                'enigma': serializer.data,
                'score': player.score
            })
        else:
            return Response({
                'correct': False,
                'message': 'Réponse incorrecte'
            })

class FloorViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Floor.objects.all()
    serializer_class = FloorSerializer
\`\`\`

### 6. URLs (game/urls.py)

\`\`\`python
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import GameViewSet, EnigmaViewSet, FloorViewSet

router = DefaultRouter()
router.register(r'games', GameViewSet)
router.register(r'enigmas', EnigmaViewSet)
router.register(r'floors', FloorViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
\`\`\`

### 7. WebSocket pour Temps Réel (game/consumers.py)

\`\`\`python
import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from .models import Game, Player

class GameConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.game_code = self.scope['url_route']['kwargs']['game_code']
        self.game_group_name = f'game_{self.game_code}'
        
        # Rejoindre le groupe de la partie
        await self.channel_layer.group_add(
            self.game_group_name,
            self.channel_name
        )
        
        await self.accept()
    
    async def disconnect(self, close_code):
        # Quitter le groupe
        await self.channel_layer.group_discard(
            self.game_group_name,
            self.channel_name
        )
    
    async def receive(self, text_data):
        data = json.loads(text_data)
        message_type = data.get('type')
        
        # Diffuser le message à tous les joueurs
        await self.channel_layer.group_send(
            self.game_group_name,
            {
                'type': 'game_message',
                'message': data
            }
        )
    
    async def game_message(self, event):
        # Envoyer le message au WebSocket
        await self.send(text_data=json.dumps(event['message']))
\`\`\`

### 8. Routing WebSocket (game/routing.py)

\`\`\`python
from django.urls import re_path
from . import consumers

websocket_urlpatterns = [
    re_path(r'ws/game/(?P<game_code>\w+)/$', consumers.GameConsumer.as_asgi()),
]
\`\`\`

### 9. ASGI Configuration (pyramide_maudite/asgi.py)

\`\`\`python
import os
from django.core.asgi import get_asgi_application
from channels.routing import ProtocolTypeRouter, URLRouter
from channels.auth import AuthMiddlewareStack
from game.routing import websocket_urlpatterns

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'pyramide_maudite.settings')

application = ProtocolTypeRouter({
    "http": get_asgi_application(),
    "websocket": AuthMiddlewareStack(
        URLRouter(websocket_urlpatterns)
    ),
})
\`\`\`

### 10. Commandes de Démarrage

\`\`\`bash
# Créer la base de données
python manage.py makemigrations
python manage.py migrate

# Charger les données des énigmes
python manage.py loaddata enigmas_seed_data.json

# Créer un superuser
python manage.py createsuperuser

# Lancer le serveur (avec support WebSocket)
daphne -b 0.0.0.0 -p 8000 pyramide_maudite.asgi:application

# Ou en développement
python manage.py runserver
\`\`\`

### 11. Sécurité et Production

#### Variables d'environnement (.env)
\`\`\`
DJANGO_SECRET_KEY=votre-clé-secrète-production
DEBUG=False
DB_NAME=pyramide_db
DB_USER=postgres
DB_PASSWORD=votre-mot-de-passe
DB_HOST=localhost
DB_PORT=5432
ALLOWED_HOSTS=votre-domaine.com,www.votre-domaine.com
\`\`\`

#### Checklist Sécurité
- ✅ Changer SECRET_KEY en production
- ✅ DEBUG=False en production
- ✅ Configurer ALLOWED_HOSTS
- ✅ Activer HTTPS (SECURE_SSL_REDIRECT)
- ✅ Cookies sécurisés (SESSION_COOKIE_SECURE)
- ✅ Limiter les tentatives de connexion
- ✅ Valider toutes les entrées utilisateur
- ✅ Utiliser des requêtes préparées (ORM Django)
- ✅ Configurer CORS correctement
- ✅ Sauvegardes régulières de la base de données

### 12. Tests

\`\`\`python
# game/tests.py
from django.test import TestCase
from .models import Game, Floor, Enigma, Player

class GameTestCase(TestCase):
    def setUp(self):
        self.floor = Floor.objects.create(
            number=1,
            name="Test Floor",
            qr_code="TEST"
        )
        self.enigma = Enigma.objects.create(
            floor=self.floor,
            order=1,
            question="Test question?",
            answer="Test answer"
        )
    
    def test_create_game(self):
        game = Game.objects.create(code="TEST01")
        self.assertEqual(game.status, 'waiting')
    
    def test_check_answer(self):
        self.assertTrue(self.enigma.check_answer("test answer"))
        self.assertTrue(self.enigma.check_answer("TEST ANSWER"))
        self.assertFalse(self.enigma.check_answer("wrong"))
\`\`\`

---

## Intégration Frontend Next.js ↔ Backend Django

### Configuration API dans Next.js

\`\`\`typescript
// lib/api.ts
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'

export async function createGame(playerName: string) {
  const response = await fetch(`${API_BASE_URL}/games/create_game/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ player_name: playerName })
  })
  return response.json()
}

export async function joinGame(gameCode: string, playerName: string) {
  const response = await fetch(`${API_BASE_URL}/games/${gameCode}/join_game/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ player_name: playerName })
  })
  return response.json()
}

export async function checkAnswer(enigmaId: number, gameCode: string, playerName: string, answer: string) {
  const response = await fetch(`${API_BASE_URL}/enigmas/${enigmaId}/check_answer/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ game_code: gameCode, player_name: playerName, answer })
  })
  return response.json()
}
\`\`\`

### WebSocket dans Next.js

\`\`\`typescript
// lib/websocket.ts
export function connectToGame(gameCode: string, onMessage: (data: any) => void) {
  const ws = new WebSocket(`ws://localhost:8000/ws/game/${gameCode}/`)
  
  ws.onmessage = (event) => {
    const data = JSON.parse(event.data)
    onMessage(data)
  }
  
  return ws
}
\`\`\`

---

Cette documentation complète vous permet de construire le backend Django pour votre escape game. Le frontend Next.js que j'ai créé communiquera avec ce backend via l'API REST et WebSocket.
