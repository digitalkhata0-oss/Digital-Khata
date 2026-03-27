
// services/employeeBiometricService.ts

const BIO_STORAGE_KEY = 'bio_employee_data';

interface BioData {
    employeeId: string;
    credentialId: string; // This will be Base64URL encoded
}

export const EmployeeBiometricService = {
    isSupported: async (): Promise<boolean> => {
        try {
            if (!window.isSecureContext) return false;
            if (!window.PublicKeyCredential) return false;
            return await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
        } catch (e) {
            console.error("Biometric support check failed", e);
            return false;
        }
    },

    register: async (employeeId: string, employeeName: string): Promise<boolean> => {
        try {
            // BufferSource to ArrayBuffer to Base64URL
            const bufferToBase64Url = (buffer: ArrayBuffer): string => {
                return btoa(String.fromCharCode(...new Uint8Array(buffer)))
                    .replace(/\+/g, '-')
                    .replace(/\//g, '_')
                    .replace(/=/g, '');
            };

            const challenge = new Uint8Array(32);
            window.crypto.getRandomValues(challenge);

            const credential = await navigator.credentials.create({
                publicKey: {
                    challenge,
                    rp: { name: "Digital Khata Employee" },
                    user: {
                        id: new TextEncoder().encode(employeeId),
                        name: employeeName,
                        displayName: employeeName,
                    },
                    pubKeyCredParams: [{ alg: -7, type: "public-key" }], // ES256
                    authenticatorSelection: {
                        authenticatorAttachment: "platform",
                        userVerification: "required",
                        residentKey: "preferred",
                    },
                    timeout: 60000,
                },
            }) as PublicKeyCredential | null;

            if (credential) {
                const credentialId = bufferToBase64Url(credential.rawId);
                const bioData: BioData = { employeeId, credentialId };
                localStorage.setItem(BIO_STORAGE_KEY, JSON.stringify(bioData));
                return true;
            }
            return false;
        } catch (e: any) {
            console.error("Employee biometric registration failed", e);
            if (e.name === 'SecurityError') {
                alert("এই ডিভাইসে বা ব্রাউজারে ফিঙ্গারপ্রিন্ট সাপোর্ট করছে না অথবা সিস্টেম পলিসি দ্বারা এটি ব্লক করা হয়েছে (যেমনঃ আইফ্রেম পারমিশন)।");
            } else if (e.name === 'NotAllowedError') {
                alert("ফিঙ্গারপ্রিন্ট পারমিশন দেওয়া হয়নি বা বাতিল করা হয়েছে।");
            } else {
                alert("ফিঙ্গারপ্রিন্ট রেজিস্ট্রেশন ব্যর্থ হয়েছে।");
            }
            return false;
        }
    },

    login: async (): Promise<string | null> => {
        try {
            const bioDataString = localStorage.getItem(BIO_STORAGE_KEY);
            if (!bioDataString) return null;

            const bioData: BioData = JSON.parse(bioDataString);

            // Base64URL to ArrayBuffer
            const base64UrlToBuffer = (base64Url: string): ArrayBuffer => {
                const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                const pad = (4 - (base64.length % 4)) % 4;
                const paddedBase64 = base64 + '='.repeat(pad);
                const binaryString = atob(paddedBase64);
                const len = binaryString.length;
                const bytes = new Uint8Array(len);
                for (let i = 0; i < len; i++) {
                    bytes[i] = binaryString.charCodeAt(i);
                }
                return bytes.buffer;
            };

            const challenge = new Uint8Array(32);
            window.crypto.getRandomValues(challenge);

            const credential = await navigator.credentials.get({
                publicKey: {
                    challenge,
                    allowCredentials: [{
                        type: 'public-key',
                        id: base64UrlToBuffer(bioData.credentialId),
                    }],
                    userVerification: 'required',
                    timeout: 60000,
                },
            }) as PublicKeyCredential | null;

            if (credential) {
                return bioData.employeeId;
            }
            return null;

        } catch (e: any) {
            console.error("Employee biometric login failed", e);
            if (e.name === 'NotAllowedError') {
                alert("লগইন বাতিল করা হয়েছে।");
            } else if (e.name === 'SecurityError') {
                alert("সিকিউরিটি পলিসির কারণে এই মুহূর্তে ফিঙ্গারপ্রিন্ট লগইন সম্ভব হচ্ছে না।");
            }
            return null;
        }
    },

    disable: () => {
        localStorage.removeItem(BIO_STORAGE_KEY);
    },

    getBiometricEmployeeId: (): string | null => {
        const bioDataString = localStorage.getItem(BIO_STORAGE_KEY);
        if (!bioDataString) return null;
        try {
            const bioData: BioData = JSON.parse(bioDataString);
            return bioData.employeeId;
        } catch {
            return null;
        }
    },
};
