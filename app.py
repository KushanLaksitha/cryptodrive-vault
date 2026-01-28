"""
CryptoDrive Vault - Flask Backend
Secure, zero-knowledge encrypted media storage using Google Drive
"""

# CRITICAL: This MUST be set BEFORE importing google_auth_oauthlib
# Allow insecure transport for local development (HTTP instead of HTTPS)
# WARNING: Remove this in production! Only for localhost development
import os
os.environ['OAUTHLIB_INSECURE_TRANSPORT'] = '1'

from flask import Flask, render_template, redirect, url_for, session, request, jsonify
from google_auth_oauthlib.flow import Flow
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.http import MediaIoBaseUpload, MediaIoBaseDownload
import io
import json
from datetime import timedelta
from functools import wraps

app = Flask(__name__)

# Security Configuration
app.secret_key = os.environ.get('SECRET_KEY', 'your-secret-key-change-in-production')
app.config['SESSION_COOKIE_HTTPONLY'] = True
app.config['SESSION_COOKIE_SECURE'] = False  # Set to True in production with HTTPS
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'
app.config['PERMANENT_SESSION_LIFETIME'] = timedelta(hours=2)

# Google OAuth Configuration
SCOPES = ['https://www.googleapis.com/auth/drive.file']
CLIENT_SECRETS_FILE = "client_secrets.json"

# Folder name in Google Drive for encrypted files
ENCRYPTED_FOLDER_NAME = "CryptoDrive_Vault"


def credentials_to_dict(credentials):
    """Convert credentials to dictionary"""
    return {
        'token': credentials.token,
        'refresh_token': credentials.refresh_token,
        'token_uri': credentials.token_uri,
        'client_id': credentials.client_id,
        'client_secret': credentials.client_secret,
        'scopes': credentials.scopes
    }


def login_required(f):
    """Decorator to require login for routes"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'credentials' not in session:
            return redirect(url_for('login'))
        return f(*args, **kwargs)
    return decorated_function


@app.route('/')
def index():
    """Landing page"""
    return render_template('index.html')


@app.route('/login')
def login():
    """Initiate Google OAuth login"""
    # Use _external=True with _scheme to ensure correct URL generation
    redirect_uri = url_for('oauth2callback', _external=True, _scheme='http')
    
    flow = Flow.from_client_secrets_file(
        CLIENT_SECRETS_FILE,
        scopes=SCOPES,
        redirect_uri=redirect_uri
    )
    
    authorization_url, state = flow.authorization_url(
        access_type='offline',
        include_granted_scopes='true'
    )
    
    session['state'] = state
    return redirect(authorization_url)


@app.route('/oauth2callback')
def oauth2callback():
    """Handle OAuth callback"""
    state = session.get('state')
    
    # Use _external=True with _scheme to ensure correct URL generation
    redirect_uri = url_for('oauth2callback', _external=True, _scheme='http')
    
    flow = Flow.from_client_secrets_file(
        CLIENT_SECRETS_FILE,
        scopes=SCOPES,
        state=state,
        redirect_uri=redirect_uri
    )
    
    flow.fetch_token(authorization_response=request.url)
    
    credentials = flow.credentials
    session['credentials'] = credentials_to_dict(credentials)
    
    return redirect(url_for('vault'))


@app.route('/vault')
@login_required
def vault():
    """Main vault interface"""
    return render_template('vault.html')


@app.route('/logout')
def logout():
    """Clear session and logout"""
    session.clear()
    return redirect(url_for('index'))


@app.route('/api/get-folder-id', methods=['GET'])
@login_required
def get_folder_id():
    """Get or create the encrypted folder in Google Drive"""
    try:
        credentials = Credentials(**session['credentials'])
        service = build('drive', 'v3', credentials=credentials)
        
        # Search for existing folder
        query = f"name='{ENCRYPTED_FOLDER_NAME}' and mimeType='application/vnd.google-apps.folder' and trashed=false"
        results = service.files().list(q=query, spaces='drive', fields='files(id, name)').execute()
        items = results.get('files', [])
        
        if items:
            folder_id = items[0]['id']
        else:
            # Create folder
            folder_metadata = {
                'name': ENCRYPTED_FOLDER_NAME,
                'mimeType': 'application/vnd.google-apps.folder'
            }
            folder = service.files().create(body=folder_metadata, fields='id').execute()
            folder_id = folder.get('id')
        
        # Update session credentials
        session['credentials'] = credentials_to_dict(credentials)
        
        return jsonify({'success': True, 'folderId': folder_id})
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/upload', methods=['POST'])
@login_required
def upload_file():
    """Upload encrypted file to Google Drive"""
    try:
        credentials = Credentials(**session['credentials'])
        service = build('drive', 'v3', credentials=credentials)
        
        data = request.get_json()
        file_data = data.get('fileData')  # Base64 encoded encrypted data
        file_name = data.get('fileName')
        folder_id = data.get('folderId')
        
        # Decode base64 data
        import base64
        file_bytes = base64.b64decode(file_data)
        
        # Create file metadata
        file_metadata = {
            'name': file_name,
            'parents': [folder_id]
        }
        
        # Upload file
        media = MediaIoBaseUpload(
            io.BytesIO(file_bytes),
            mimetype='application/octet-stream',
            resumable=True
        )
        
        file = service.files().create(
            body=file_metadata,
            media_body=media,
            fields='id, name'
        ).execute()
        
        # Update session credentials
        session['credentials'] = credentials_to_dict(credentials)
        
        return jsonify({
            'success': True,
            'fileId': file.get('id'),
            'fileName': file.get('name')
        })
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/list-files', methods=['GET'])
@login_required
def list_files():
    """List all encrypted files in the vault folder"""
    try:
        credentials = Credentials(**session['credentials'])
        service = build('drive', 'v3', credentials=credentials)
        
        folder_id = request.args.get('folderId')
        
        # Query files in folder
        query = f"'{folder_id}' in parents and trashed=false"
        results = service.files().list(
            q=query,
            spaces='drive',
            fields='files(id, name, createdTime, size)',
            orderBy='createdTime desc'
        ).execute()
        
        files = results.get('files', [])
        
        # Update session credentials
        session['credentials'] = credentials_to_dict(credentials)
        
        return jsonify({'success': True, 'files': files})
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/download/<file_id>', methods=['GET'])
@login_required
def download_file(file_id):
    """Download encrypted file from Google Drive"""
    try:
        credentials = Credentials(**session['credentials'])
        service = build('drive', 'v3', credentials=credentials)
        
        # Download file
        request_obj = service.files().get_media(fileId=file_id)
        file_stream = io.BytesIO()
        downloader = MediaIoBaseDownload(file_stream, request_obj)
        
        done = False
        while not done:
            status, done = downloader.next_chunk()
        
        # Get file content
        file_stream.seek(0)
        file_data = file_stream.read()
        
        # Update session credentials
        session['credentials'] = credentials_to_dict(credentials)
        
        # Return as base64
        import base64
        encoded_data = base64.b64encode(file_data).decode('utf-8')
        
        return jsonify({'success': True, 'fileData': encoded_data})
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/delete/<file_id>', methods=['DELETE'])
@login_required
def delete_file(file_id):
    """Delete encrypted file from Google Drive"""
    try:
        credentials = Credentials(**session['credentials'])
        service = build('drive', 'v3', credentials=credentials)
        
        # Delete file
        service.files().delete(fileId=file_id).execute()
        
        # Update session credentials
        session['credentials'] = credentials_to_dict(credentials)
        
        return jsonify({'success': True})
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True, host='localhost', port=5000)