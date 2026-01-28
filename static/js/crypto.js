/**
 * CryptoDrive Vault - Cryptography Module
 * Implements AES-256-GCM encryption with PBKDF2 key derivation
 */

class CryptoManager {
    constructor() {
        this.algorithm = 'AES-GCM';
        this.keyLength = 256;
        this.ivLength = 12; // 96 bits for GCM
        this.saltLength = 16; // 128 bits
        this.tagLength = 128; // 128 bits authentication tag
        this.iterations = 100000; // PBKDF2 iterations
    }

    /**
     * Generate cryptographically secure random bytes
     */
    generateRandomBytes(length) {
        return crypto.getRandomValues(new Uint8Array(length));
    }

    /**
     * Derive encryption key from password using PBKDF2
     */
    async deriveKey(password, salt) {
        const encoder = new TextEncoder();
        const passwordBuffer = encoder.encode(password);

        // Import password as key material
        const keyMaterial = await crypto.subtle.importKey(
            'raw',
            passwordBuffer,
            { name: 'PBKDF2' },
            false,
            ['deriveBits', 'deriveKey']
        );

        // Derive AES key
        const key = await crypto.subtle.deriveKey(
            {
                name: 'PBKDF2',
                salt: salt,
                iterations: this.iterations,
                hash: 'SHA-256'
            },
            keyMaterial,
            {
                name: this.algorithm,
                length: this.keyLength
            },
            false,
            ['encrypt', 'decrypt']
        );

        return key;
    }

    /**
     * Encrypt data with AES-256-GCM
     */
    async encryptData(data, password) {
        try {
            // Generate random salt and IV
            const salt = this.generateRandomBytes(this.saltLength);
            const iv = this.generateRandomBytes(this.ivLength);

            // Derive encryption key from password
            const key = await this.deriveKey(password, salt);

            // Convert data to ArrayBuffer if needed
            let dataBuffer;
            if (data instanceof ArrayBuffer) {
                dataBuffer = data;
            } else if (data instanceof Uint8Array) {
                dataBuffer = data.buffer;
            } else {
                throw new Error('Data must be ArrayBuffer or Uint8Array');
            }

            // Encrypt data
            const encryptedData = await crypto.subtle.encrypt(
                {
                    name: this.algorithm,
                    iv: iv,
                    tagLength: this.tagLength
                },
                key,
                dataBuffer
            );

            // Combine salt + iv + encrypted data
            const result = new Uint8Array(
                salt.length + iv.length + encryptedData.byteLength
            );
            result.set(salt, 0);
            result.set(iv, salt.length);
            result.set(new Uint8Array(encryptedData), salt.length + iv.length);

            return result;
        } catch (error) {
            console.error('Encryption error:', error);
            throw new Error('Failed to encrypt data: ' + error.message);
        }
    }

    /**
     * Decrypt data with AES-256-GCM
     */
    async decryptData(encryptedData, password) {
        try {
            // Extract salt, IV, and encrypted data
            const data = new Uint8Array(encryptedData);
            
            const salt = data.slice(0, this.saltLength);
            const iv = data.slice(this.saltLength, this.saltLength + this.ivLength);
            const encrypted = data.slice(this.saltLength + this.ivLength);

            // Derive decryption key from password
            const key = await this.deriveKey(password, salt);

            // Decrypt data
            const decryptedData = await crypto.subtle.decrypt(
                {
                    name: this.algorithm,
                    iv: iv,
                    tagLength: this.tagLength
                },
                key,
                encrypted
            );

            return new Uint8Array(decryptedData);
        } catch (error) {
            console.error('Decryption error:', error);
            throw new Error('Failed to decrypt data. Wrong password or corrupted file.');
        }
    }

    /**
     * Encrypt a file
     */
    async encryptFile(file, password) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = async (e) => {
                try {
                    const arrayBuffer = e.target.result;
                    const encryptedData = await this.encryptData(arrayBuffer, password);
                    resolve(encryptedData);
                } catch (error) {
                    reject(error);
                }
            };
            
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsArrayBuffer(file);
        });
    }

    /**
     * Decrypt file data and return as Blob
     */
    async decryptToBlob(encryptedData, password, mimeType = 'image/jpeg') {
        try {
            const decryptedData = await this.decryptData(encryptedData, password);
            return new Blob([decryptedData], { type: mimeType });
        } catch (error) {
            throw error;
        }
    }

    /**
     * Convert ArrayBuffer to Base64
     */
    arrayBufferToBase64(buffer) {
        let binary = '';
        const bytes = new Uint8Array(buffer);
        const len = bytes.byteLength;
        for (let i = 0; i < len; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return btoa(binary);
    }

    /**
     * Convert Base64 to ArrayBuffer
     */
    base64ToArrayBuffer(base64) {
        const binaryString = atob(base64);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }
        return bytes.buffer;
    }

    /**
     * Calculate password strength
     */
    calculatePasswordStrength(password) {
        let strength = 0;
        
        if (password.length >= 8) strength += 25;
        if (password.length >= 12) strength += 25;
        if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength += 25;
        if (/\d/.test(password)) strength += 12.5;
        if (/[^a-zA-Z0-9]/.test(password)) strength += 12.5;
        
        return Math.min(strength, 100);
    }

    /**
     * Get password strength color
     */
    getPasswordStrengthColor(strength) {
        if (strength < 30) return '#EF4444'; // Weak - Red
        if (strength < 60) return '#F59E0B'; // Medium - Orange
        if (strength < 90) return '#10B981'; // Good - Green
        return '#3B82F6'; // Strong - Blue
    }
}

// Export for use in other scripts
window.CryptoManager = CryptoManager;