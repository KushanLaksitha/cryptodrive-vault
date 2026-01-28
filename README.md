# 🔐 CryptoDrive Vault

[![Python](https://img.shields.io/badge/Python-3.8%2B-blue.svg)](https://www.python.org/)
[![Flask](https://img.shields.io/badge/Flask-3.0-green.svg)](https://flask.palletsprojects.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Security](https://img.shields.io/badge/Encryption-AES--256--GCM-red.svg)](https://en.wikipedia.org/wiki/Galois/Counter_Mode)

**Zero-Knowledge Encrypted Cloud Storage** - Your photos, your cloud, your keys. Nobody else can read your files—not even us.

---

## 📸 Screenshots

### 1. Landing Page
![Landing Page](screenshots/landing-page.png)

**Features Shown:**
- Modern dark-themed design with blue gradient accents
- Hero section with floating animation
- Feature cards showcasing security benefits
- Technology stack badges
- Security guarantees section
- Clean, professional layout

---

### 2. Google OAuth Login

**What Happens:**
- Click "Launch Vault" button
- Redirected to Google's secure login page
- Sign in with your Google account
- Grant permission for Drive access
- Automatic redirect back to vault

---

### 3. Main Vault Interface
![Vault Interface](screenshots/vault-interface.png)

**Interface Elements:**
- Sticky header with logout button
- Vault statistics (total files, encryption type, storage)
- Drag-and-drop upload zone
- File gallery with grid/list view toggle
- Real-time file count updates
- Responsive design

---

### 4. Upload with Password
![Upload Modal](screenshots/upload-modal.png)

**Encryption Process:**
- Select images via click or drag-and-drop
- Password modal appears
- Real-time password strength indicator
  - Red: Weak (< 30%)
  - Orange: Medium (30-60%)
  - Green: Good (60-90%)
  - Blue: Strong (90%+)
- Important warning about password recovery
- Encrypt & upload button

---

### 5. File Gallery - Grid View
![File Gallery Grid](screenshots/file-gallery-grid.png)

**Gallery Features:**
- Beautiful card-based layout
- File preview placeholders
- File metadata (date, size)
- View and Delete actions per file
- Hover effects with smooth transitions
- Encrypted filename display

---

### 6. File Gallery - List View
![File Gallery List](screenshots/file-gallery-list.png)

**List View Features:**
- Compact list layout
- Quick scanning of multiple files
- Same metadata and actions
- Toggle between grid/list views
- Responsive on all devices

---

### 7. Decrypt and View Image
![Decrypt Modal](screenshots/decrypt-modal.png)

**Decryption Flow:**
- Click "View" button on any file
- Password prompt appears
- Enter your master password
- Browser decrypts file locally
- Shows progress: "Downloading..." → "Decrypting..."

---

### 8. Fullscreen Image Viewer
![Image Viewer](screenshots/image-viewer.png)

**Viewer Features:**
- Fullscreen display
- Close button (ESC key support)
- Clean viewing experience
- No data stored after closing
- Image decrypted in memory only

---

### 9. Encrypted Files in Google Drive
![Google Drive Encrypted](screenshots/google-drive-encrypted.png)

**What You See:**
- "CryptoDrive_Vault" folder in your Drive
- Files named like: `encrypted_1234567890_abc123.vault`
- Google Drive shows "No preview available"
- Files are completely unreadable
- Only your app can decrypt them

---

### 10. Password Strength Indicator

**Strength Levels:**
- **Weak** (Red bar, 0-30%): Short password, no complexity
- **Medium** (Orange bar, 30-60%): Decent length, some complexity
- **Good** (Green bar, 60-90%): Strong length, good mix
- **Strong** (Blue bar, 90-100%): Excellent security

---


## 📝 How to Take Your Own Screenshots

To create the screenshots folder for your own installation:

### 1. Create Screenshots Directory
```bash
mkdir screenshots
```

### 2. Capture Screenshots

**Landing Page:**
- Navigate to `http://localhost:5000`
- Capture full page
- Save as `screenshots/landing-page.png`

**OAuth Login:**
- Click "Launch Vault"
- Capture Google login page
- Save as `screenshots/oauth-login.png`

**Vault Interface:**
- After logging in
- Capture main vault page
- Save as `screenshots/vault-interface.png`

**Upload Modal:**
- Click upload area
- Select an image
- Capture password modal
- Save as `screenshots/upload-modal.png`

**File Gallery:**
- After uploading files
- Capture grid view
- Save as `screenshots/file-gallery-grid.png`
- Toggle to list view
- Save as `screenshots/file-gallery-list.png`

**Decrypt Modal:**
- Click "View" on a file
- Capture password prompt
- Save as `screenshots/decrypt-modal.png`

**Image Viewer:**
- After decryption
- Capture fullscreen viewer
- Save as `screenshots/image-viewer.png`

**Google Drive:**
- Go to drive.google.com
- Open CryptoDrive_Vault folder
- Capture encrypted files
- Save as `screenshots/google-drive-encrypted.png`

### 3. Screenshot Tools

**Windows:**
- Snipping Tool (Win + Shift + S)
- Windows Game Bar (Win + G)

**Mac:**
- Screenshot tool (Cmd + Shift + 5)
- Preview app

**Linux:**
- GNOME Screenshot
- Flameshot

**Browser Extensions:**
- Awesome Screenshot
- Nimbus Screenshot
- Full Page Screen Capture

---

## 🌟 Key Features

### 🔒 **Military-Grade Security**
- **AES-256-GCM Encryption**: Bank-level encryption
- **PBKDF2 Key Derivation**: 100,000+ iterations
- **Zero-Knowledge Architecture**: Server never sees passwords
- **Unique Encryption**: Each file gets unique salt and IV

### ☁️ **Smart Cloud Integration**
- **Your Google Drive**: Use existing storage
- **OAuth 2.0**: Secure login
- **Private Folders**: Dedicated vault folder
- **Always Encrypted**: Unreadable in Drive

### 🎨 **Modern UI/UX**
- **Drag & Drop**: Easy upload
- **Password Strength**: Real-time indicator
- **Grid/List Views**: Flexible browsing
- **Fullscreen Viewer**: Secure viewing
- **Responsive Design**: Works everywhere

---

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Google account
- Modern browser

### Installation

```bash
# 1. Clone repository
git clone https://github.com/kushanlaksitha/cryptodrive-vault.git
cd cryptodrive-vault

# 2. Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Set up Google OAuth (see GOOGLE_SETUP_GUIDE.md)
# - Create project in Google Cloud Console
# - Enable Google Drive API
# - Create OAuth credentials
# - Download as client_secrets.json

# 5. Run application
python app.py

# 6. Open browser
# http://localhost:5000
```

---

## 📖 Documentation

- **[README.md](README.md)** - This file (overview + screenshots)
- **[GOOGLE_SETUP_GUIDE.md](GOOGLE_SETUP_GUIDE.md)** - Detailed Google Cloud setup
- **[QUICK_REFERENCE.md](QUICK_REFERENCE.md)** - Command quick reference  
- **[TESTING_GUIDE.md](TESTING_GUIDE.md)** - Testing procedures
- **[PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)** - Code documentation

---

## 🔐 Security Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    USER'S BROWSER                       │
│  ┌──────────────────────────────────────────────────┐  │
│  │  1. User selects image file                      │  │
│  │  2. User enters master password                  │  │
│  │  3. Generate random salt (128-bit)               │  │
│  │  4. Generate random IV (96-bit)                  │  │
│  │  5. Derive key: PBKDF2(password, salt, 100000)  │  │
│  │  6. Encrypt: AES-256-GCM(file, key, iv)        │  │
│  │  7. Combine: salt + iv + encrypted_data         │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
                         ↓ HTTPS
┌─────────────────────────────────────────────────────────┐
│                    FLASK SERVER                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │  • Receives encrypted data only                  │  │
│  │  • Never sees password or keys                   │  │
│  │  • Uploads to Google Drive via API              │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
                         ↓ HTTPS
┌─────────────────────────────────────────────────────────┐
│                   GOOGLE DRIVE                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │  • Stores encrypted binary data                  │  │
│  │  • Files unreadable without decryption          │  │
│  │  • No preview available in Drive UI             │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

---

## 🛠️ Technology Stack

**Backend:**
- Flask 3.0 - Python web framework
- Google OAuth 2.0 - Secure authentication  
- Google Drive API v3 - Cloud storage

**Frontend:**
- HTML5 - Modern markup
- CSS3 - Animations and styling
- JavaScript ES6+ - Client logic
- Web Crypto API - Browser encryption

**Security:**
- AES-256-GCM - Authenticated encryption
- PBKDF2-SHA256 - Key derivation
- Random Salt & IV - Unique encryption

---

## ⚠️ Important Notes

### Master Password
- ❌ **CANNOT BE RECOVERED** if forgotten
- ✅ Use strong passwords (12+ characters)
- ✅ Store in password manager
- ✅ Each file can have different password

### Security
- ✅ Files encrypted before upload
- ✅ Server never sees passwords or keys
- ✅ Files unreadable in Google Drive
- ⚠️ File metadata (name, size, date) visible

---

## 🐛 Troubleshooting

| Error | Solution |
|-------|----------|
| `client_secrets.json not found` | Download OAuth credentials from Google Cloud |
| `redirect_uri_mismatch` | Add `http://localhost:5000/oauth2callback` to Google Cloud Console |
| `InsecureTransportError` | Set `OAUTHLIB_INSECURE_TRANSPORT=1` for local dev |
| `Wrong password` | Passwords are case-sensitive and file-specific |

See [GOOGLE_SETUP_GUIDE.md](GOOGLE_SETUP_GUIDE.md) for detailed troubleshooting.

---

## 📊 Performance

| File Size | Encryption Time |
|-----------|----------------|
| 500 KB | ~40 ms |
| 1 MB | ~75 ms |
| 5 MB | ~220 ms |
| 10 MB | ~430 ms |

*Tested on: Intel i5, 8GB RAM, Chrome*

---

## 🤝 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create feature branch
3. Test thoroughly
4. Submit pull request

---

## 📄 License

MIT License - See [LICENSE](LICENSE) file

---

## 👤 Author

**Kushan Kumarasiri**

Zero-knowledge encrypted storage demonstration using modern web technologies.

---

## 🙏 Acknowledgments

- Flask - Web framework
- Google Cloud Platform - OAuth & Drive API
- Web Crypto API - Browser encryption
- AES-GCM - Authenticated encryption
- PBKDF2 - Key derivation

---

<div align="center">

**🔐 Your Data. Your Keys. Your Privacy.**

Made with ❤️ for Privacy-Conscious Users

[Documentation](README.md) · [Setup Guide](GOOGLE_SETUP_GUIDE.md) · [Quick Reference](QUICK_REFERENCE.md)

</div>