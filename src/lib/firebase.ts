import { initializeApp } from 'firebase/app';
import { getAuth as getRealAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged as realOnAuthStateChanged } from 'firebase/auth';
import { 
  initializeFirestore, 
  persistentLocalCache, 
  persistentMultipleTabManager,
  doc, 
  getDocFromServer, 
  getDoc 
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Detect if Firebase is configured with real credentials or template placeholders
export const isFirebasePlaceholder = !firebaseConfig.apiKey || 
  firebaseConfig.apiKey === 'remixed-api-key' || 
  firebaseConfig.apiKey.includes('remixed');

const sanitizedConfig = { ...firebaseConfig };
if (isFirebasePlaceholder) {
  // Use a schema-valid Google API key format so Firebase SDK doesn't throw a format error on boot
  sanitizedConfig.apiKey = 'AIzaSyPlaceholderApiKeyForLocalOfflineMode123';
  if (sanitizedConfig.appId === 'remixed-app-id') {
    sanitizedConfig.appId = '1:1234567890:web:1234567890abcdef';
  }
}

const app = initializeApp(sanitizedConfig);

// Initialize Firestore with robust persistent multi-tab offline cache
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager(),
  })
}, sanitizedConfig.firestoreDatabaseId);

const realAuth = getRealAuth(app);

// Simple pub-sub for mock auth state updates
const mockAuthCallbacks = new Set<(user: any) => void>();
let mockUser: any = null;

// Read mock user from localStorage if it exists
try {
  const storedUser = localStorage.getItem('kiddyapps_mock_user');
  if (storedUser) {
    mockUser = JSON.parse(storedUser);
  }
} catch (e) {
  console.error("Failed to parse mock user:", e);
}

// Proxied Auth to support both real Firebase setup and robust mock/offline mode
export const auth = new Proxy(realAuth, {
  get(target, prop, receiver) {
    if (isFirebasePlaceholder) {
      if (prop === 'currentUser') {
        return mockUser;
      }
    }
    return Reflect.get(target, prop, receiver);
  }
});

export const googleProvider = new GoogleAuthProvider();

export async function testConnection() {
  if (isFirebasePlaceholder) {
    console.log("Firebase Connection: Mock Connected");
    return;
  }
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log("Firebase Connection: OK");
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration.");
    }
  }
}

export async function isAdmin(uid: string, email?: string | null): Promise<boolean> {
  if (email === 'ardy.syafii@gmail.com') return true;
  if (isFirebasePlaceholder) {
    if (email === 'audit@kiddyapps.local' || email === 'admin@kiddyapps.local') return true;
    return false;
  }
  try {
    const adminDoc = await getDoc(doc(db, 'admins', uid));
    return adminDoc.exists();
  } catch {
    return false;
  }
}

export const onAuthStateChanged = (authInstance: any, callback: (user: any) => void) => {
  if (isFirebasePlaceholder) {
    mockAuthCallbacks.add(callback);
    // Trigger immediately in next microtask
    setTimeout(() => {
      callback(mockUser);
    }, 0);
    return () => {
      mockAuthCallbacks.delete(callback);
    };
  } else {
    return realOnAuthStateChanged(realAuth, callback);
  }
};

export const signInWithGoogle = async () => {
  if (isFirebasePlaceholder) {
    // Perform simulated fast sign-in with a local mock Google Account!
    const simulatedUser = {
      uid: 'mock-teacher-uid',
      displayName: 'Guru Kartika (Demo)',
      email: 'guru@kartika.sch.id',
      emailVerified: true,
      isAnonymous: false,
      photoURL: null,
      providerData: [],
    } as any;
    mockUser = simulatedUser;
    localStorage.setItem('kiddyapps_mock_user', JSON.stringify(simulatedUser));
    mockAuthCallbacks.forEach(cb => cb(simulatedUser));
    return { user: simulatedUser };
  } else {
    return signInWithPopup(auth, googleProvider);
  }
};

export const logout = async () => {
  if (isFirebasePlaceholder) {
    mockUser = null;
    localStorage.removeItem('kiddyapps_mock_user');
    localStorage.removeItem('kiddyapps_audit_mode');
    localStorage.removeItem('kiddyapps_audit_expiry');
    mockAuthCallbacks.forEach(cb => cb(null));
  } else {
    await signOut(auth);
  }
};
