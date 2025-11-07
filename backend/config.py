# ═══════════════════════════════════════════════════════════
# CONFIGURATION FILE
# Reads settings from .env and provides defaults
# ═══════════════════════════════════════════════════════════

import os
from dotenv import load_dotenv

# ⭐⭐⭐ LOAD ENVIRONMENT VARIABLES
load_dotenv()

# ═══════════════════════════════════════════════════════════
# FLASK SETTINGS
# ═══════════════════════════════════════════════════════════

FLASK_ENV = os.getenv('FLASK_ENV', 'development')
SECRET_KEY = os.getenv('SECRET_KEY', 'dev-secret-key-change-in-production')
FLASK_HOST = '0.0.0.0'
FLASK_PORT = 5000
DEBUG = (FLASK_ENV == 'development')

# ═══════════════════════════════════════════════════════════
# PATHS
# ═══════════════════════════════════════════════════════════

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_FOLDER = os.path.join(BASE_DIR, 'uploads')
PDF_FOLDER = os.path.join(BASE_DIR, 'pdfs')

# Create folders if they don't exist
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(PDF_FOLDER, exist_ok=True)

# ═══════════════════════════════════════════════════════════
# WHISPER AI SETTINGS (100% FREE - Runs locally!)
# ═══════════════════════════════════════════════════════════

WHISPER_MODEL = os.getenv('WHISPER_MODEL', 'base')
# Options: tiny, base, small, medium, large
# Recommendation: 'base' for good balance

# ═══════════════════════════════════════════════════════════
# OLLAMA SETTINGS (Llama 3.2 - FREE - Runs locally!)
# ═══════════════════════════════════════════════════════════

OLLAMA_URL = os.getenv('OLLAMA_URL', 'http://localhost:11434')
OLLAMA_MODEL = os.getenv('OLLAMA_MODEL', 'llama3.2')

# ═══════════════════════════════════════════════════════════
# N8N WEBHOOK URL (Hostinger)
# ═══════════════════════════════════════════════════════════

N8N_WEBHOOK_URL = os.getenv('N8N_WEBHOOK_URL', 'https://your-n8n.hostinger.com/webhook/medivoice')

# ⚠️ IMPORTANT: Update N8N_WEBHOOK_URL in .env file with your actual webhook URL!

# ═══════════════════════════════════════════════════════════
# FILE SETTINGS
# ═══════════════════════════════════════════════════════════

MAX_FILE_SIZE = int(os.getenv('MAX_FILE_SIZE', 104857600))  # 100 MB default
ALLOWED_AUDIO_EXTENSIONS = {'.wav', '.mp3', '.webm', '.m4a', '.ogg', '.flac'}

# ═══════════════════════════════════════════════════════════
# CORS SETTINGS (Allow frontend to connect)
# ═══════════════════════════════════════════════════════════

CORS_ORIGINS = [
    'http://localhost:5173',  # Vite dev server
    'http://localhost:3000',   # Alternative port
    'http://127.0.0.1:5173',
    'http://127.0.0.1:3000'
]

# ═══════════════════════════════════════════════════════════
# SOCKETIO SETTINGS (For live recording)
# ═══════════════════════════════════════════════════════════

SOCKETIO_CORS_ALLOWED_ORIGINS = '*'

# ═══════════════════════════════════════════════════════════
# STARTUP MESSAGE
# ═══════════════════════════════════════════════════════════

print("=" * 60)
print("✅ Configuration loaded successfully!")
print("=" * 60)
print(f"🔧 Environment: {FLASK_ENV}")
print(f"📁 Upload folder: {UPLOAD_FOLDER}")
print(f"📁 PDF folder: {PDF_FOLDER}")
print(f"🤖 Whisper model: {WHISPER_MODEL}")
print(f"🦙 Ollama URL: {OLLAMA_URL}")
print(f"🦙 Ollama model: {OLLAMA_MODEL}")
print(f"🔗 n8n webhook: {N8N_WEBHOOK_URL}")
print(f"📦 Max file size: {MAX_FILE_SIZE / (1024*1024):.0f} MB")
print("=" * 60)