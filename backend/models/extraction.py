# ═══════════════════════════════════════════════════════════
# MEDICAL INFORMATION EXTRACTION (100% FREE!)
# Uses Llama 3.2 via Ollama to extract medical data
# Runs LOCALLY - no API key needed!
# ═══════════════════════════════════════════════════════════

import requests
import json
import time

# Get Ollama settings from config
try:
    from config import OLLAMA_URL, OLLAMA_MODEL
except:
    OLLAMA_URL = 'http://localhost:11434'
    OLLAMA_MODEL = 'llama3.2'

def extract_medical_info(transcription_text):
    """
    Extract structured medical information from consultation transcription
    using Llama 3.2 AI (FREE!)
    
    Args:
        transcription_text (str): The full consultation transcription
    
    Returns:
        dict: Structured medical information
    """
    
    print("🦙 Extracting medical information with Llama 3.2...")
    start_time = time.time()
    
    # Prompt for Llama AI
    prompt = f"""You are a medical AI assistant. Extract structured medical information from this doctor-patient consultation transcription.

TRANSCRIPTION:
{transcription_text}

Extract and return ONLY a valid JSON object with these fields:
{{
    "diagnoses": ["list of diagnoses or suspected conditions"],
    "symptoms": ["list of symptoms mentioned"],
    "medications": [
        {{
            "name": "medication name",
            "dosage": "dosage amount",
            "frequency": "how often to take",
            "duration": "how long to take",
            "instructions": "special instructions"
        }}
    ],
    "prohibitions": ["things patient should avoid"],
    "recommendations": ["lifestyle recommendations and advice"],
    "follow_up": "when to follow up or return"
}}

IMPORTANT RULES:
1. Return ONLY valid JSON, no extra text
2. If a field has no information, use empty array [] or empty string ""
3. Be precise and extract only what was explicitly mentioned
4. Use medical terminology when appropriate
5. Keep medication instructions clear and specific

JSON OUTPUT:"""

    try:
        # Call Ollama API
        response = requests.post(
            f"{OLLAMA_URL}/api/generate",
            json={
                "model": OLLAMA_MODEL,
                "prompt": prompt,
                "stream": False,
                "options": {
                    "temperature": 0.3,
                    "top_p": 0.9,
                    "top_k": 40
                }
            },
            timeout=120
        )
        
        response.raise_for_status()
        result = response.json()
        
        ai_response = result.get('response', '')
        
        print(f"📝 Raw AI response length: {len(ai_response)} characters")
        
        # Parse JSON from response
        medical_data = parse_medical_json(ai_response)
        
        processing_time = time.time() - start_time
        print(f"✅ Medical extraction complete! ({processing_time:.2f}s)")
        
        # Validate and clean data
        medical_data = validate_medical_data(medical_data)
        
        return medical_data
        
    except requests.exceptions.RequestException as e:
        print(f"❌ Ollama API error: {str(e)}")
        print(f"💡 Make sure Ollama is running: ollama serve")
        raise Exception(f"Failed to connect to Ollama: {str(e)}")
    
    except Exception as e:
        print(f"❌ Extraction error: {str(e)}")
        raise Exception(f"Failed to extract medical info: {str(e)}")

def parse_medical_json(ai_response):
    """Parse JSON from AI response"""
    ai_response = ai_response.strip()
    
    # Remove markdown code blocks
    if ai_response.startswith('```json'):
        ai_response = ai_response[7:]
    if ai_response.startswith('```'):
        ai_response = ai_response[3:]
    if ai_response.endswith('```'):
        ai_response = ai_response[:-3]
    
    ai_response = ai_response.strip()
    
    # Find JSON object
    start_idx = ai_response.find('{')
    end_idx = ai_response.rfind('}')
    
    if start_idx == -1 or end_idx == -1:
        print("⚠️ No JSON found in response, using defaults")
        return get_default_medical_data()
    
    json_str = ai_response[start_idx:end_idx + 1]
    
    try:
        medical_data = json.loads(json_str)
        print("✅ JSON parsed successfully")
        return medical_data
    except json.JSONDecodeError as e:
        print(f"⚠️ JSON parse error: {str(e)}")
        print("Using default structure...")
        return get_default_medical_data()

def validate_medical_data(data):
    """Validate and clean medical data"""
    validated = {
        'diagnoses': [],
        'symptoms': [],
        'medications': [],
        'prohibitions': [],
        'recommendations': [],
        'follow_up': ''
    }
    
    # Validate diagnoses
    if isinstance(data.get('diagnoses'), list):
        validated['diagnoses'] = [str(d).strip() for d in data['diagnoses'] if d]
    
    # Validate symptoms
    if isinstance(data.get('symptoms'), list):
        validated['symptoms'] = [str(s).strip() for s in data['symptoms'] if s]
    
    # Validate medications
    if isinstance(data.get('medications'), list):
        for med in data['medications']:
            if isinstance(med, dict):
                validated_med = {
                    'name': str(med.get('name', '')).strip(),
                    'dosage': str(med.get('dosage', '')).strip(),
                    'frequency': str(med.get('frequency', '')).strip(),
                    'duration': str(med.get('duration', '')).strip(),
                    'instructions': str(med.get('instructions', '')).strip()
                }
                if validated_med['name']:
                    validated['medications'].append(validated_med)
    
    # Validate prohibitions
    if isinstance(data.get('prohibitions'), list):
        validated['prohibitions'] = [str(p).strip() for p in data['prohibitions'] if p]
    
    # Validate recommendations
    if isinstance(data.get('recommendations'), list):
        validated['recommendations'] = [str(r).strip() for r in data['recommendations'] if r]
    
    # Validate follow_up
    if data.get('follow_up'):
        validated['follow_up'] = str(data['follow_up']).strip()
    
    print(f"✅ Validated data:")
    print(f"   - Diagnoses: {len(validated['diagnoses'])}")
    print(f"   - Symptoms: {len(validated['symptoms'])}")
    print(f"   - Medications: {len(validated['medications'])}")
    print(f"   - Prohibitions: {len(validated['prohibitions'])}")
    print(f"   - Recommendations: {len(validated['recommendations'])}")
    
    return validated

def get_default_medical_data():
    """Return default empty medical data"""
    return {
        'diagnoses': [],
        'symptoms': [],
        'medications': [],
        'prohibitions': [],
        'recommendations': [],
        'follow_up': ''
    }

def test_ollama_connection():
    """Test if Ollama is running"""
    try:
        response = requests.get(f"{OLLAMA_URL}/api/tags", timeout=5)
        response.raise_for_status()
        models = response.json().get('models', [])
        
        print(f"✅ Ollama is running!")
        print(f"📋 Available models: {[m.get('name') for m in models]}")
        
        model_names = [m.get('name', '') for m in models]
        if OLLAMA_MODEL in model_names or any(OLLAMA_MODEL in name for name in model_names):
            print(f"✅ {OLLAMA_MODEL} is available!")
            return True
        else:
            print(f"⚠️ {OLLAMA_MODEL} not found. Available: {model_names}")
            print(f"💡 Run: ollama pull {OLLAMA_MODEL}")
            return False
            
    except Exception as e:
        print(f"❌ Ollama connection failed: {str(e)}")
        print(f"💡 Make sure Ollama is running:")
        print(f"   1. Open new terminal")
        print(f"   2. Run: ollama serve")
        return False

# Test connection on module load
print("🔍 Testing Ollama connection...")
test_ollama_connection()

print("✅ Medical extraction module loaded!")