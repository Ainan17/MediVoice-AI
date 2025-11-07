# ═══════════════════════════════════════════════════════════
# MEDIVOICE AI - MAIN APPLICATION FILE
# Flask server with all endpoints
# ═══════════════════════════════════════════════════════════

from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from flask_socketio import SocketIO, emit
import os
import json
from datetime import datetime

from config import *
from models.transcription import transcribe_audio
from models.extraction import extract_medical_info
from services.report_generator import generate_report
from services.pdf_generator import generate_pdf
from services.notification_service import send_to_n8n

# ═══════════════════════════════════════════════════════════
# FLASK APP SETUP
# ═══════════════════════════════════════════════════════════

app = Flask(__name__)
app.config['SECRET_KEY'] = SECRET_KEY
app.config['MAX_CONTENT_LENGTH'] = MAX_FILE_SIZE
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['PDF_FOLDER'] = PDF_FOLDER

CORS(app, resources={r"/*": {"origins": CORS_ORIGINS}})
socketio = SocketIO(app, cors_allowed_origins=SOCKETIO_CORS_ALLOWED_ORIGINS)

pending_approvals = {}

# ═══════════════════════════════════════════════════════════
# HEALTH CHECK
# ═══════════════════════════════════════════════════════════

@app.route('/health', methods=['GET'])
def health_check():
    """Check if server is running"""
    return jsonify({
        'status': 'healthy',
        'service': 'MediVoice AI',
        'version': '1.0.0',
        'timestamp': datetime.now().isoformat()
    })

# ═══════════════════════════════════════════════════════════
# TRANSCRIPTION ENDPOINT
# ═══════════════════════════════════════════════════════════

@app.route('/api/transcribe', methods=['POST'])
def transcribe():
    """Main endpoint: Receive audio, transcribe, extract medical info"""
    print("\n" + "="*60)
    print("🎤 NEW TRANSCRIPTION REQUEST")
    print("="*60)
    
    try:
        if 'audio' not in request.files:
            print("❌ No audio file in request")
            return jsonify({"error": "No audio file provided"}), 400
        
        audio_file = request.files['audio']
        
        if audio_file.filename == '':
            print("❌ Empty filename")
            return jsonify({"error": "Empty filename"}), 400
        
        patient_info = {}
        if 'patient_info' in request.form:
            patient_info = json.loads(request.form.get('patient_info'))
        
        print(f"👤 Patient: {patient_info.get('name', 'Unknown')}")
        print(f"📁 Audio file: {audio_file.filename}")
        
        # Save audio
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        filename = f"audio_{timestamp}.webm"
        file_path = os.path.join(UPLOAD_FOLDER, filename)
        audio_file.save(file_path)
        print(f"💾 Saved to: {file_path}")
        
        # Transcribe
        print("\n🔄 Step 1: Transcribing audio...")
        transcription_data = transcribe_audio(file_path)
        print(f"✅ Transcription complete!")
        
        # Extract medical info
        print("\n🔄 Step 2: Extracting medical info...")
        medical_data = extract_medical_info(transcription_data['text'])
        print(f"✅ Extraction complete!")
        
        # Generate report
        print("\n🔄 Step 3: Generating report...")
        report = generate_report(transcription_data, medical_data, patient_info)
        print(f"✅ Report generated: {report['report_id']}")
        
        # Store for approval
        consultation_id = report['report_id']
        pending_approvals[consultation_id] = {
            'report': report,
            'patient_info': patient_info,
            'audio_path': file_path
        }
        
        # Cleanup audio
        try:
            os.remove(file_path)
            print(f"🗑️ Deleted audio file")
        except:
            pass
        
        print("\n✅ REQUEST COMPLETED!")
        print("="*60 + "\n")
        
        return jsonify({
            'success': True,
            'consultation_id': consultation_id,
            'report': {
                'transcription': transcription_data['text'],
                'language_detected': transcription_data.get('language', 'unknown'),
                'medical_information': medical_data
            }
        }), 200
        
    except Exception as e:
        print(f"\n❌ ERROR: {str(e)}")
        print("="*60 + "\n")
        import traceback
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# ═══════════════════════════════════════════════════════════
# APPROVE & SEND ENDPOINT
# ═══════════════════════════════════════════════════════════

@app.route('/api/approve-and-send', methods=['POST'])
def approve_and_send():
    """Doctor approves report and sends to patient"""
    print("\n" + "="*60)
    print("✅ APPROVAL & SEND REQUEST")
    print("="*60)
    
    try:
        data = request.json
        consultation_id = data.get('approval_id')
        
        if not consultation_id or consultation_id not in pending_approvals:
            print(f"❌ Consultation not found: {consultation_id}")
            return jsonify({"error": "Consultation not found"}), 404
        
        stored = pending_approvals[consultation_id]
        report_data = data.get('report_data', stored['report'])
        patient_info = data.get('patient_info', stored['patient_info'])
        
        print(f"📋 Report: {consultation_id}")
        print(f"👤 Patient: {patient_info.get('name')}")
        
        # Generate PDF
        print("\n🔄 Step 4: Generating PDF...")
        pdf_path = generate_pdf(report_data, patient_info)
        pdf_filename = os.path.basename(pdf_path)
        print(f"✅ PDF created: {pdf_filename}")
        
        # Send to n8n
        print("\n🔄 Step 5: Sending to n8n...")
        notification_result = send_to_n8n(report_data, patient_info, pdf_path)
        
        if notification_result.get('success'):
            print("✅ Sent to n8n successfully!")
        else:
            print(f"⚠️ n8n send warning: {notification_result.get('error')}")
        
        # Cleanup
        del pending_approvals[consultation_id]
        
        print("\n✅ APPROVAL & SEND COMPLETED!")
        print("="*60 + "\n")
        
        return jsonify({
            'success': True,
            'message': 'Report approved and sent',
            'pdf_filename': pdf_filename,
            'pdf_path': pdf_path,
            'notification_result': notification_result
        }), 200
        
    except Exception as e:
        print(f"\n❌ ERROR: {str(e)}")
        print("="*60 + "\n")
        import traceback
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# ═══════════════════════════════════════════════════════════
# PDF DOWNLOAD ENDPOINT
# ═══════════════════════════════════════════════════════════

@app.route('/api/download-pdf/<filename>', methods=['GET'])
def download_pdf(filename):
    """Download PDF file"""
    try:
        pdf_path = os.path.join(PDF_FOLDER, filename)
        
        if not os.path.exists(pdf_path):
            print(f"❌ PDF not found: {filename}")
            return jsonify({"error": "PDF not found"}), 404
        
        print(f"📥 Downloading PDF: {filename}")
        
        return send_file(
            pdf_path,
            as_attachment=True,
            download_name=filename,
            mimetype='application/pdf'
        )
        
    except Exception as e:
        print(f"❌ Error downloading PDF: {str(e)}")
        return jsonify({"error": str(e)}), 500

# ═══════════════════════════════════════════════════════════
# UTILITY ENDPOINTS
# ═══════════════════════════════════════════════════════════

@app.route('/api/pending-approvals', methods=['GET'])
def get_pending_approvals():
    """Get list of pending approvals"""
    return jsonify({
        'count': len(pending_approvals),
        'approvals': list(pending_approvals.keys())
    })

# ═══════════════════════════════════════════════════════════
# WEBSOCKET EVENTS
# ═══════════════════════════════════════════════════════════

@socketio.on('connect')
def handle_connect():
    """Client connected"""
    print("🔌 Client connected via WebSocket")
    emit('connected', {'status': 'connected'})

@socketio.on('disconnect')
def handle_disconnect():
    """Client disconnected"""
    print("🔌 Client disconnected")

@socketio.on('audio_chunk')
def handle_audio_chunk(data):
    """Receive audio chunk for live transcription"""
    print("🎤 Received audio chunk")
    emit('transcription_update', {'text': 'Streaming...'})

# ═══════════════════════════════════════════════════════════
# START SERVER
# ═══════════════════════════════════════════════════════════

if __name__ == '__main__':
    print("\n" + "="*60)
    print("🏥 MEDIVOICE AI - MEDICAL TRANSCRIPTION SYSTEM")
    print("="*60)
    print("🚀 Starting server...")
    print(f"🌐 Server: http://{FLASK_HOST}:{FLASK_PORT}")
    print(f"✅ Live Recording: Enabled")
    print(f"🤖 Whisper Model: {WHISPER_MODEL}")
    print(f"🦙 Ollama Model: {OLLAMA_MODEL}")
    print("="*60 + "\n")
    
    socketio.run(
        app,
        host=FLASK_HOST,
        port=FLASK_PORT,
        debug=DEBUG,
        allow_unsafe_werkzeug=True
    )