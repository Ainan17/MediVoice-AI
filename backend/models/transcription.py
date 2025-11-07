# ═══════════════════════════════════════════════════════════
# WHISPER AI TRANSCRIPTION (100% FREE!)
# Converts speech to text using OpenAI's Whisper model
# Runs LOCALLY - no API key needed!
# ═══════════════════════════════════════════════════════════

from faster_whisper import WhisperModel
import os
import time

# Get model size from config
try:
    from config import WHISPER_MODEL
    MODEL_SIZE = WHISPER_MODEL
except:
    MODEL_SIZE = "base"

DEVICE = "cpu"
COMPUTE_TYPE = "int8"

print(f"🔄 Loading Whisper model: {MODEL_SIZE}...")
try:
    model = WhisperModel(MODEL_SIZE, device=DEVICE, compute_type=COMPUTE_TYPE)
    print(f"✅ Whisper model '{MODEL_SIZE}' loaded successfully!")
except Exception as e:
    print(f"⚠️ Warning loading Whisper model: {e}")
    print("Model will be downloaded on first use.")
    model = None

def transcribe_audio(audio_path, language=None):
    """
    Transcribe audio file to text using Whisper AI (FREE!)
    
    Args:
        audio_path (str): Path to audio file
        language (str, optional): Language code (e.g., 'en', 'es', 'hi')
    
    Returns:
        dict: Transcription results
    """
    
    global model
    
    start_time = time.time()
    
    print(f"🎤 Transcribing audio: {os.path.basename(audio_path)}")
    print(f"📏 File size: {os.path.getsize(audio_path) / 1024:.2f} KB")
    
    try:
        # Load model if not already loaded
        if model is None:
            print(f"🔄 Loading Whisper model: {MODEL_SIZE}...")
            model = WhisperModel(MODEL_SIZE, device=DEVICE, compute_type=COMPUTE_TYPE)
            print(f"✅ Model loaded!")
        
        # Transcribe
        segments, info = model.transcribe(
            audio_path,
            language=language,
            beam_size=5,
            vad_filter=True,
            vad_parameters=dict(min_silence_duration_ms=500)
        )
        
        detected_language = info.language
        language_probability = info.language_probability
        
        print(f"🌍 Detected language: {detected_language} ({language_probability:.2%} confidence)")
        
        # Collect segments
        full_text = []
        segment_list = []
        
        for segment in segments:
            full_text.append(segment.text)
            segment_list.append({
                'start': segment.start,
                'end': segment.end,
                'text': segment.text
            })
            print(f"⏱️ [{segment.start:.2f}s → {segment.end:.2f}s] {segment.text}")
        
        transcription = " ".join(full_text)
        processing_time = time.time() - start_time
        
        print(f"✅ Transcription complete! ({processing_time:.2f}s)")
        print(f"📝 Text length: {len(transcription)} characters")
        
        return {
            'text': transcription.strip(),
            'language': detected_language,
            'language_probability': language_probability,
            'segments': segment_list,
            'processing_time': processing_time,
            'word_count': len(transcription.split())
        }
        
    except Exception as e:
        print(f"❌ Transcription error: {str(e)}")
        raise Exception(f"Failed to transcribe audio: {str(e)}")

print("✅ Whisper transcription module loaded!")