/**
 * CryptoDrive Vault - Main Application Logic
 */

// Global state
let cryptoManager;
let folderId = null;
let selectedFiles = [];
let currentView = 'grid';

// Initialize on page load
document.addEventListener('DOMContentLoaded', async () => {
    cryptoManager = new CryptoManager();
    await initializeVault();
    setupEventListeners();
});

/**
 * Initialize vault - get folder ID and load files
 */
async function initializeVault() {
    try {
        showLoading(true);
        
        // Get or create encrypted folder
        const response = await fetch('/api/get-folder-id');
        const data = await response.json();
        
        if (data.success) {
            folderId = data.folderId;
            await loadFiles();
        } else {
            showError('Failed to initialize vault: ' + data.error);
        }
    } catch (error) {
        console.error('Initialization error:', error);
        showError('Failed to connect to Google Drive');
    } finally {
        showLoading(false);
    }
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
    // File input change
    const fileInput = document.getElementById('fileInput');
    fileInput.addEventListener('change', handleFileSelect);
    
    // Drag and drop
    const uploadZone = document.getElementById('uploadZone');
    uploadZone.addEventListener('dragover', handleDragOver);
    uploadZone.addEventListener('dragleave', handleDragLeave);
    uploadZone.addEventListener('drop', handleDrop);
    
    // Password input strength meter
    const passwordInput = document.getElementById('masterPassword');
    passwordInput.addEventListener('input', updatePasswordStrength);
    
    // Close modals on escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closePasswordModal();
            closeImageViewer();
        }
    });
}

/**
 * Handle file selection
 */
function handleFileSelect(event) {
    const files = Array.from(event.target.files);
    if (files.length > 0) {
        selectedFiles = files;
        showPasswordModal('upload');
    }
}

/**
 * Handle drag over
 */
function handleDragOver(event) {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.classList.add('dragover');
}

/**
 * Handle drag leave
 */
function handleDragLeave(event) {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.classList.remove('dragover');
}

/**
 * Handle drop
 */
function handleDrop(event) {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.classList.remove('dragover');
    
    const files = Array.from(event.dataTransfer.files).filter(file => 
        file.type.startsWith('image/')
    );
    
    if (files.length > 0) {
        selectedFiles = files;
        showPasswordModal('upload');
    } else {
        showError('Please drop image files only');
    }
}

/**
 * Show password modal
 */
function showPasswordModal(mode = 'upload') {
    const modal = document.getElementById('passwordModal');
    const btnText = document.getElementById('modalBtnText');
    
    if (mode === 'upload') {
        btnText.textContent = 'Encrypt & Upload';
    } else {
        btnText.textContent = 'Decrypt & View';
    }
    
    modal.classList.add('active');
    document.getElementById('masterPassword').focus();
}

/**
 * Close password modal
 */
function closePasswordModal() {
    const modal = document.getElementById('passwordModal');
    modal.classList.remove('active');
    document.getElementById('masterPassword').value = '';
    document.getElementById('modalMessage').innerHTML = '';
    updatePasswordStrength();
    selectedFiles = [];
    document.getElementById('fileInput').value = '';
}

/**
 * Handle password form submission
 */
async function handlePasswordSubmit(event) {
    event.preventDefault();
    
    const password = document.getElementById('masterPassword').value;
    const btnText = document.getElementById('modalBtnText');
    
    if (!password) {
        showModalError('Please enter a password');
        return;
    }
    
    if (password.length < 8) {
        showModalError('Password must be at least 8 characters');
        return;
    }
    
    // Check if uploading or viewing
    if (selectedFiles.length > 0) {
        await uploadFiles(password);
    } else {
        // Viewing mode will be handled separately
        closePasswordModal();
    }
}

/**
 * Upload files
 */
async function uploadFiles(password) {
    try {
        const btnText = document.getElementById('modalBtnText');
        btnText.textContent = 'Encrypting...';
        
        for (let i = 0; i < selectedFiles.length; i++) {
            const file = selectedFiles[i];
            btnText.textContent = `Encrypting ${i + 1}/${selectedFiles.length}...`;
            
            // Encrypt file
            const encryptedData = await cryptoManager.encryptFile(file, password);
            
            // Convert to base64 for upload
            const base64Data = cryptoManager.arrayBufferToBase64(encryptedData);
            
            // Generate encrypted filename
            const timestamp = Date.now();
            const randomSuffix = Math.random().toString(36).substring(2, 8);
            const encryptedFileName = `encrypted_${timestamp}_${randomSuffix}.vault`;
            
            btnText.textContent = `Uploading ${i + 1}/${selectedFiles.length}...`;
            
            // Upload to Google Drive
            const response = await fetch('/api/upload', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    fileData: base64Data,
                    fileName: encryptedFileName,
                    folderId: folderId
                })
            });
            
            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.error || 'Upload failed');
            }
        }
        
        showModalSuccess(`Successfully encrypted and uploaded ${selectedFiles.length} file(s)!`);
        
        // Wait a bit before closing
        setTimeout(() => {
            closePasswordModal();
            loadFiles();
        }, 1500);
        
    } catch (error) {
        console.error('Upload error:', error);
        showModalError('Upload failed: ' + error.message);
        document.getElementById('modalBtnText').textContent = 'Encrypt & Upload';
    }
}

/**
 * Load files from Google Drive
 */
async function loadFiles() {
    try {
        const response = await fetch(`/api/list-files?folderId=${folderId}`);
        const data = await response.json();
        
        if (data.success) {
            displayFiles(data.files);
            document.getElementById('totalFiles').textContent = data.files.length;
        } else {
            showError('Failed to load files: ' + data.error);
        }
    } catch (error) {
        console.error('Load files error:', error);
        showError('Failed to load files');
    }
}

/**
 * Display files in gallery
 */
function displayFiles(files) {
    const gallery = document.getElementById('gallery');
    const emptyState = document.getElementById('emptyState');
    const gallerySection = document.getElementById('gallerySection');
    
    gallery.innerHTML = '';
    
    if (files.length === 0) {
        emptyState.style.display = 'block';
        gallerySection.style.display = 'none';
        return;
    }
    
    emptyState.style.display = 'none';
    gallerySection.style.display = 'block';
    
    files.forEach(file => {
        const card = createFileCard(file);
        gallery.appendChild(card);
    });
}

/**
 * Create file card element
 */
function createFileCard(file) {
    const card = document.createElement('div');
    card.className = 'file-card';
    
    const createdDate = new Date(file.createdTime);
    const dateStr = createdDate.toLocaleDateString();
    const timeStr = createdDate.toLocaleTimeString();
    
    const fileSize = file.size ? formatFileSize(file.size) : 'Unknown';
    
    card.innerHTML = `
        <div class="file-preview">🖼️</div>
        <div class="file-info">
            <div class="file-name" title="${file.name}">${file.name}</div>
            <div class="file-meta">
                <span>📅 ${dateStr}</span>
                <span>💾 ${fileSize}</span>
            </div>
            <div class="file-actions">
                <button class="btn-view" onclick="viewFile('${file.id}', '${file.name}')">
                    👁️ View
                </button>
                <button class="btn-delete" onclick="deleteFile('${file.id}', '${file.name}')">
                    🗑️ Delete
                </button>
            </div>
        </div>
    `;
    
    return card;
}

/**
 * View encrypted file
 */
async function viewFile(fileId, fileName) {
    // Show password modal for decryption
    const modal = document.getElementById('passwordModal');
    const btnText = document.getElementById('modalBtnText');
    btnText.textContent = 'Decrypt & View';
    
    modal.classList.add('active');
    
    // Store fileId for later use
    modal.dataset.fileId = fileId;
    modal.dataset.fileName = fileName;
    
    // Override form submission
    const form = document.getElementById('passwordForm');
    form.onsubmit = async (e) => {
        e.preventDefault();
        await decryptAndViewFile(fileId, fileName);
    };
}

/**
 * Decrypt and view file
 */
async function decryptAndViewFile(fileId, fileName) {
    try {
        const password = document.getElementById('masterPassword').value;
        const btnText = document.getElementById('modalBtnText');
        
        if (!password) {
            showModalError('Please enter your password');
            return;
        }
        
        btnText.textContent = 'Downloading...';
        
        // Download encrypted file
        const response = await fetch(`/api/download/${fileId}`);
        const data = await response.json();
        
        if (!data.success) {
            throw new Error(data.error || 'Download failed');
        }
        
        btnText.textContent = 'Decrypting...';
        
        // Convert base64 to ArrayBuffer
        const encryptedData = cryptoManager.base64ToArrayBuffer(data.fileData);
        
        // Decrypt
        const decryptedBlob = await cryptoManager.decryptToBlob(encryptedData, password);
        
        // Create URL and display
        const url = URL.createObjectURL(decryptedBlob);
        const viewerImage = document.getElementById('viewerImage');
        viewerImage.src = url;
        
        closePasswordModal();
        openImageViewer();
        
        // Clean up URL after viewing
        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 60000); // 1 minute
        
    } catch (error) {
        console.error('Decrypt error:', error);
        showModalError('Decryption failed. Wrong password or corrupted file.');
        document.getElementById('modalBtnText').textContent = 'Decrypt & View';
    }
}

/**
 * Delete file
 */
async function deleteFile(fileId, fileName) {
    if (!confirm(`Are you sure you want to delete "${fileName}"?\n\nThis action cannot be undone.`)) {
        return;
    }
    
    try {
        const response = await fetch(`/api/delete/${fileId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            showSuccess('File deleted successfully');
            await loadFiles();
        } else {
            showError('Failed to delete file: ' + data.error);
        }
    } catch (error) {
        console.error('Delete error:', error);
        showError('Failed to delete file');
    }
}

/**
 * Open image viewer
 */
function openImageViewer() {
    document.getElementById('imageViewer').classList.add('active');
}

/**
 * Close image viewer
 */
function closeImageViewer() {
    const viewer = document.getElementById('imageViewer');
    viewer.classList.remove('active');
    const viewerImage = document.getElementById('viewerImage');
    URL.revokeObjectURL(viewerImage.src);
    viewerImage.src = '';
}

/**
 * Set view mode
 */
function setView(view) {
    currentView = view;
    const gallery = document.getElementById('gallery');
    const viewBtns = document.querySelectorAll('.view-btn');
    
    viewBtns.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    if (view === 'list') {
        gallery.classList.add('list-view');
    } else {
        gallery.classList.remove('list-view');
    }
}

/**
 * Refresh gallery
 */
async function refreshGallery() {
    showLoading(true);
    await loadFiles();
    showLoading(false);
}

/**
 * Update password strength indicator
 */
function updatePasswordStrength() {
    const password = document.getElementById('masterPassword').value;
    const strengthBar = document.getElementById('strengthBar');
    
    if (!password) {
        strengthBar.style.width = '0%';
        return;
    }
    
    const strength = cryptoManager.calculatePasswordStrength(password);
    const color = cryptoManager.getPasswordStrengthColor(strength);
    
    strengthBar.style.width = strength + '%';
    strengthBar.style.backgroundColor = color;
}

/**
 * Show loading state
 */
function showLoading(show) {
    const loading = document.getElementById('loading');
    const gallerySection = document.getElementById('gallerySection');
    
    if (show) {
        loading.classList.add('active');
        gallerySection.style.display = 'none';
    } else {
        loading.classList.remove('active');
    }
}

/**
 * Show modal error message
 */
function showModalError(message) {
    const messageDiv = document.getElementById('modalMessage');
    messageDiv.innerHTML = `
        <div class="alert alert-error">
            <span>❌</span>
            <div>${message}</div>
        </div>
    `;
}

/**
 * Show modal success message
 */
function showModalSuccess(message) {
    const messageDiv = document.getElementById('modalMessage');
    messageDiv.innerHTML = `
        <div class="alert alert-success">
            <span>✅</span>
            <div>${message}</div>
        </div>
    `;
}

/**
 * Show error notification
 */
function showError(message) {
    alert('Error: ' + message);
}

/**
 * Show success notification
 */
function showSuccess(message) {
    alert(message);
}

/**
 * Format file size
 */
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}