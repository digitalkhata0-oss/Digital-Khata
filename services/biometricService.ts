
import { db, auth } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { signInWithEmailAndPassword } from 'firebase/auth';

export const BiometricService = {
    // ব্রাউজার এবং এনভায়রনমেন্ট সাপোর্ট চেক
    isSupported: async () => {
        try {
            // WebAuthn এর জন্য সিকিউর কনটেক্সট (HTTPS) আবশ্যক
            if (!window.isSecureContext) {
                console.warn("Biometrics requires a secure context (HTTPS)");
                return false;
            }

            if (!window.PublicKeyCredential) return false;

            return await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
        } catch (e) {
            console.error("Biometric support check failed", e);
            return false;
        }
    },

    // ফায়ারবেস ডাটাবেসে স্ট্যাটাস আপডেট
    updateDB: async (enabled: boolean) => {
        try {
            const user = auth.currentUser;
            if (user) {
                await updateDoc(doc(db, 'users', user.uid), {
                    biometricEnabled: enabled
                });
            }
        } catch (e) {
            console.error("Database update failed", e);
        }
    },

    // নতুন ফিঙ্গারপ্রিন্ট রেজিস্ট্রেশন
    register: async (email: string, pass: string) => {
        try {
            const available = await BiometricService.isSupported();
            if (!available) {
                alert("আপনার ব্রাউজার বা ডিভাইসটি ফিঙ্গারপ্রিন্ট সাপোর্ট করছে না অথবা সিকিউর মোডে নেই।");
                return false;
            }

            const challenge = new Uint8Array(32);
            window.crypto.getRandomValues(challenge);

            // ইউজার আইডি হিসেবে ইমেইল এনকোড করা হচ্ছে
            const userId = new TextEncoder().encode(email);

            const credential = await navigator.credentials.create({
                publicKey: {
                    challenge,
                    rp: { name: "Digital Khata" },
                    user: {
                        id: userId,
                        name: email,
                        displayName: email
                    },
                    pubKeyCredParams: [
                        { alg: -7, type: "public-key" }, // ES256
                        { alg: -257, type: "public-key" } // RS256
                    ],
                    authenticatorSelection: { 
                        authenticatorAttachment: "platform", 
                        userVerification: "required",
                        residentKey: "preferred",
                        requireResidentKey: false
                    },
                    timeout: 60000
                }
            });

            if (credential) {
                localStorage.setItem('bio_email', btoa(email));
                localStorage.setItem('bio_pass', btoa(pass));
                localStorage.setItem('bio_enabled', 'true');
                await BiometricService.updateDB(true);
                return true;
            }
            return false;
        } catch (e: any) {
            console.error("Biometric registration failed:", e);
            if (e.name === 'SecurityError') {
                alert("আপনার ব্রাউজার বা সিস্টেম পলিসি ফিঙ্গারপ্রিন্ট ব্যবহারের অনুমতি দিচ্ছে না। যদি আপনি এটি একটি আইফ্রেমে ব্যবহার করেন, তবে নিশ্চিত করুন যে 'publickey-credentials-create' অনুমতি দেওয়া আছে।");
            } else if (e.name === 'NotAllowedError') {
                console.log("User cancelled biometric setup");
            } else {
                alert("ফিঙ্গারপ্রিন্ট রেজিস্ট্রেশন ব্যর্থ হয়েছে: " + e.message);
            }
            return false;
        }
    },

    // ফিঙ্গারপ্রিন্ট দিয়ে লগইন
    login: async () => {
        try {
            const isEnabled = localStorage.getItem('bio_enabled') === 'true';
            if (!isEnabled) return null;

            const challenge = new Uint8Array(32);
            window.crypto.getRandomValues(challenge);

            const assertion = await navigator.credentials.get({
                publicKey: {
                    challenge,
                    timeout: 60000,
                    userVerification: "required"
                }
            });

            if (assertion) {
                const email = atob(localStorage.getItem('bio_email') || '');
                const pass = atob(localStorage.getItem('bio_pass') || '');
                
                if (email && pass) {
                    const userCredential = await signInWithEmailAndPassword(auth, email, pass);
                    return { user: userCredential.user, token: await userCredential.user.getIdToken() };
                }
            }
            return null;
        } catch (e: any) {
            if (e.name === 'SecurityError') {
                alert("সিস্টেম পলিসি ফিঙ্গারপ্রিন্ট দিয়ে লগইন করার অনুমতি দিচ্ছে না।");
            } else if (e.name !== 'NotAllowedError') {
                console.error("Biometric login failed", e);
            }
            return null;
        }
    },

    disable: async () => {
        localStorage.removeItem('bio_email');
        localStorage.removeItem('bio_pass');
        localStorage.removeItem('bio_enabled');
        await BiometricService.updateDB(false);
    }
};
