"""
CryptoDrive Vault - Setup Checker
This script checks if your environment is properly configured
"""

import os
import sys
import json

def print_header(text):
    print("\n" + "="*60)
    print(f"  {text}")
    print("="*60)

def check_python_version():
    print_header("Checking Python Version")
    version = sys.version_info
    print(f"Python version: {version.major}.{version.minor}.{version.micro}")
    
    if version.major >= 3 and version.minor >= 8:
        print("✅ Python version is compatible (3.8+)")
        return True
    else:
        print("❌ Python version too old. Need 3.8 or higher")
        return False

def check_client_secrets():
    print_header("Checking client_secrets.json")
    
    if not os.path.exists('client_secrets.json'):
        print("❌ client_secrets.json NOT FOUND!")
        print("\n📝 You need to create this file:")
        print("1. Go to: https://console.cloud.google.com/")
        print("2. Create a new project or select existing one")
        print("3. Enable Google Drive API")
        print("4. Go to: APIs & Services → Credentials")
        print("5. Create OAuth 2.0 Client ID (Web application)")
        print("6. Add authorized redirect URI: http://localhost:5000/oauth2callback")
        print("7. Download the JSON file")
        print("8. Save it as 'client_secrets.json' in this directory")
        return False
    
    print("✅ client_secrets.json exists")
    
    # Check if file is valid JSON
    try:
        with open('client_secrets.json', 'r') as f:
            data = json.load(f)
        
        print("✅ File is valid JSON")
        
        # Check structure
        if 'web' in data:
            print("✅ Contains 'web' configuration")
            
            required_keys = ['client_id', 'client_secret', 'auth_uri', 'token_uri']
            missing_keys = [key for key in required_keys if key not in data['web']]
            
            if missing_keys:
                print(f"❌ Missing required keys: {', '.join(missing_keys)}")
                return False
            else:
                print("✅ All required keys present")
            
            # Show client ID (partial)
            client_id = data['web'].get('client_id', '')
            if client_id:
                masked_id = client_id[:20] + "..." + client_id[-25:]
                print(f"✅ Client ID: {masked_id}")
            
            # Check redirect URIs
            redirect_uris = data['web'].get('redirect_uris', [])
            if 'http://localhost:5000/oauth2callback' in redirect_uris:
                print("✅ Correct redirect URI configured")
            else:
                print("⚠️  WARNING: redirect_uris should include:")
                print("   http://localhost:5000/oauth2callback")
                print(f"   Current URIs: {redirect_uris}")
            
            return True
        else:
            print("❌ Invalid structure: missing 'web' key")
            print("\n💡 Your file should look like this:")
            print('''{
  "web": {
    "client_id": "YOUR_CLIENT_ID.apps.googleusercontent.com",
    "client_secret": "YOUR_CLIENT_SECRET",
    "auth_uri": "https://accounts.google.com/o/oauth2/auth",
    "token_uri": "https://oauth2.googleapis.com/token",
    "redirect_uris": ["http://localhost:5000/oauth2callback"]
  }
}''')
            return False
            
    except json.JSONDecodeError as e:
        print(f"❌ Invalid JSON format: {e}")
        print("\n💡 The file might be empty or corrupted")
        print("Download a fresh copy from Google Cloud Console")
        return False
    except Exception as e:
        print(f"❌ Error reading file: {e}")
        return False

def check_dependencies():
    print_header("Checking Python Dependencies")
    
    required = [
        'flask',
        'google.auth',
        'google_auth_oauthlib',
        'googleapiclient'
    ]
    
    all_installed = True
    for package in required:
        try:
            __import__(package)
            print(f"✅ {package}")
        except ImportError:
            print(f"❌ {package} - NOT INSTALLED")
            all_installed = False
    
    if not all_installed:
        print("\n💡 Install missing packages:")
        print("pip install -r requirements.txt")
    
    return all_installed

def check_directory_structure():
    print_header("Checking Directory Structure")
    
    required_files = {
        'app.py': 'Main application file',
        'requirements.txt': 'Dependencies list',
        'templates/index.html': 'Landing page template',
        'templates/vault.html': 'Vault interface template',
        'static/js/crypto.js': 'Cryptography module',
        'static/js/vault.js': 'Vault logic'
    }
    
    all_present = True
    for file_path, description in required_files.items():
        if os.path.exists(file_path):
            print(f"✅ {file_path}")
        else:
            print(f"❌ {file_path} - MISSING ({description})")
            all_present = False
    
    return all_present

def check_environment():
    print_header("Checking Environment Variables")
    
    secret_key = os.environ.get('SECRET_KEY')
    if secret_key:
        print(f"✅ SECRET_KEY is set (length: {len(secret_key)})")
    else:
        print("⚠️  SECRET_KEY not set (will use default - NOT RECOMMENDED)")
        print("💡 Set it with:")
        print("   export SECRET_KEY='your-random-secret-key'  # Linux/Mac")
        print("   set SECRET_KEY=your-random-secret-key       # Windows")
    
    flask_env = os.environ.get('FLASK_ENV', 'production')
    print(f"ℹ️  FLASK_ENV: {flask_env}")

def main():
    print("""
╔══════════════════════════════════════════════════════════╗
║                                                          ║
║         CryptoDrive Vault - Setup Checker               ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
""")
    
    checks = {
        "Python Version": check_python_version(),
        "client_secrets.json": check_client_secrets(),
        "Dependencies": check_dependencies(),
        "Directory Structure": check_directory_structure(),
    }
    
    check_environment()
    
    print_header("Summary")
    
    passed = sum(checks.values())
    total = len(checks)
    
    for check_name, status in checks.items():
        status_icon = "✅" if status else "❌"
        print(f"{status_icon} {check_name}")
    
    print(f"\n📊 Checks Passed: {passed}/{total}")
    
    if passed == total:
        print("\n🎉 All checks passed! You're ready to run:")
        print("   python app.py")
        print("\n🌐 Then open: http://localhost:5000")
    else:
        print("\n⚠️  Please fix the issues above before running the application")
        print("\n📖 See README.md for detailed setup instructions")
    
    print("\n" + "="*60)

if __name__ == '__main__':
    main()