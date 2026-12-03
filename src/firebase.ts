import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  updateProfile,
  reload,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  getFirestore,
  setLogLevel,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  onSnapshot,
  serverTimestamp,
  query,
  orderBy,
  limit,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import {
  AppActivityItem,
  ChatMessageItem,
  ClassNumber,
  StudyTask,
  TutorPersonaRole,
  UserAccount,
  UserRole,
} from './types/study';

// Silence noisy @firebase/firestore internal connection retries in offline/restricted environments
try {
  setLogLevel('silent');
} catch {}

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const DEFAULT_SUPER_ADMIN_EMAIL = 'luckytripathi319@gmail.com';

/**
 * Retrieves a valid Firebase ID token for the current user.
 * Never fabricates synthetic tokens; handles network/offline errors cleanly.
 */
export async function getSafeIdToken(
  fbUser?: FirebaseUser | null,
  forceRefresh: boolean = false
): Promise<string | null> {
  const user = fbUser ?? auth.currentUser;
  if (!user) return null;

  try {
    const token = await user.getIdToken(forceRefresh);
    return token || null;
  } catch (err) {
    if (forceRefresh) {
      try {
        const cached = await user.getIdToken(false);
        return cached || null;
      } catch {}
    }
    return null;
  }
}

function canUseFirestoreForCurrentUser(): boolean {
  return Boolean(auth.currentUser);
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): void {
  const msg = error instanceof Error ? error.message : String(error);
  if (
    msg.includes('client is offline') ||
    msg.includes('Fetching auth token failed') ||
    msg.includes('backend connection failed')
  ) {
    return;
  }
  const errInfo: FirestoreErrorInfo = {
    error: msg,
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.warn('Firestore Operation Notice: ', JSON.stringify(errInfo));
}

export function sanitizeFirestoreId(rawId: string): string {
  const cleaned = rawId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  return cleaned || `id_${Date.now()}`;
}

export function boundStringArray(arr: string[], maxItems: number): string[] {
  return arr
    .filter((item) => typeof item === 'string' && item.trim().length > 0)
    .map((item) => item.trim().slice(0, 120))
    .slice(0, maxItems);
}

function parseSafeIso(val?: string | null): string {
  if (!val) return '';
  const ms = Date.parse(val);
  return Number.isNaN(ms) ? '' : new Date(ms).toISOString();
}

export function mapFirebaseAuthErrorMessage(err: any): string {
  const code = String(err?.code || '');
  const msg = String(err?.message || '');
  if (
    code.includes('token-service-api-has-not-been-used') ||
    msg.includes('token-service-api-has-not-been-used')
  ) {
    return 'Session token refresh service is temporarily unavailable. Please sign in again with your email and password.';
  }
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email address already exists. Please log in instead.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/user-not-found':
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/too-many-requests':
      return 'Too many attempts detected. Please wait a moment before trying again.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not yet enabled in the Firebase project console. Please enable the Email/Password provider in Firebase Authentication or sign in with Google.';
    case 'auth/network-request-failed':
      return 'Network error while communicating with Firebase Authentication. Please check your connection.';
    case 'auth/user-disabled':
      return 'This account has been disabled by an administrator.';
    default:
      return err?.message || 'Authentication error occurred. Please try again.';
  }
}

export async function syncFirebaseUserWithBackend(
  fbUser: FirebaseUser,
  preferredClass: ClassNumber = 10,
  preferredStream?: string,
  forceRefreshToken: boolean = false
): Promise<UserAccount | null> {
  try {
    const idToken = await getSafeIdToken(fbUser, forceRefreshToken);
    if (!idToken) return null;
    const res = await fetch('/api/auth/sync-google-user', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({
        fullName:
          fbUser.displayName ||
          (fbUser.email ? fbUser.email.split('@')[0] : 'Student'),
        preferredClass,
        preferredStream,
        photoURL: fbUser.photoURL || undefined,
        emailVerified: Boolean(fbUser.emailVerified),
        creationTime: fbUser.metadata?.creationTime || undefined,
        lastSignInTime: fbUser.metadata?.lastSignInTime || undefined,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      return data.account as UserAccount;
    }
  } catch (err) {
    console.warn('Backend Firebase user sync notice:', err);
  }
  return null;
}

async function ensureVerifiedFirestoreUserProfile(
  fbUser: FirebaseUser,
  preferredClass: ClassNumber,
  overrideDisplayName?: string,
  preferredStream?: string
): Promise<{
  userRole: UserRole;
  firestoreCreatedAtIso?: string;
  existingProfile?: Record<string, any>;
}> {
  const uid = sanitizeFirestoreId(fbUser.uid);
  const email = (fbUser.email || '').trim().toLowerCase().slice(0, 254);
  const displayName = (
    overrideDisplayName ||
    fbUser.displayName ||
    email.split('@')[0] ||
    'SmartStudy Student'
  ).slice(0, 120);

  const isSuperAdmin =
    email.toLowerCase() === DEFAULT_SUPER_ADMIN_EMAIL.toLowerCase();
  let userRole: UserRole = isSuperAdmin ? 'admin' : 'user';
  let firestoreCreatedAtIso: string | undefined;
  let existingProfile: Record<string, any> | undefined;

  if (!canUseFirestoreForCurrentUser()) {
    return { userRole, firestoreCreatedAtIso, existingProfile };
  }

  const userDocRef = doc(db, 'users', uid);
  const path = `users/${uid}`;

  try {
    const snap = await getDoc(userDocRef);
    if (!snap.exists()) {
      const initialData: Record<string, any> = {
        uid,
        email,
        displayName,
        preferredClass,
        bookmarkedChapterIds: [],
        completedChapterIds: [],
        readTopicIds: [],
        learnedFlashcardIds: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (preferredStream) {
        initialData.preferredStream = preferredStream.slice(0, 120);
      }
      await setDoc(userDocRef, initialData);
      existingProfile = initialData;
    } else {
      const existingData = snap.data();
      existingProfile = existingData;
      if (existingData.createdAt?.toDate) {
        firestoreCreatedAtIso = existingData.createdAt.toDate().toISOString();
      }
      if (!isSuperAdmin && existingData.role) {
        userRole = existingData.role as UserRole;
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }

  return { userRole, firestoreCreatedAtIso, existingProfile };
}

export async function signInWithGoogleAccount(
  preferredClass: ClassNumber = 10
): Promise<UserAccount> {
  const cred = await signInWithPopup(auth, googleProvider);
  const fbUser = cred.user;
  const uid = sanitizeFirestoreId(fbUser.uid);
  const email = (fbUser.email || '').trim().toLowerCase().slice(0, 254);
  const fallbackName = (
    fbUser.displayName ||
    email.split('@')[0] ||
    'SmartStudy Student'
  ).slice(0, 120);

  const isSuperAdmin =
    email.toLowerCase() === DEFAULT_SUPER_ADMIN_EMAIL.toLowerCase();

  const { userRole, firestoreCreatedAtIso, existingProfile } =
    await ensureVerifiedFirestoreUserProfile(fbUser, preferredClass, fallbackName);

  const savedName = String(existingProfile?.displayName || fallbackName).trim();
  const savedClass = (Number(existingProfile?.preferredClass) || preferredClass) as ClassNumber;
  const savedStream = existingProfile?.preferredStream ? String(existingProfile.preferredStream) : undefined;
  const savedTargetExam = existingProfile?.targetExam ? String(existingProfile.targetExam) : undefined;
  const savedSchool = existingProfile?.schoolName ? String(existingProfile.schoolName) : undefined;
  const savedBio = existingProfile?.bio ? String(existingProfile.bio) : undefined;
  const savedGoals = existingProfile?.learningGoals ? String(existingProfile.learningGoals) : undefined;
  const savedCredits = typeof existingProfile?.unlockedArgonCredits === 'number' ? existingProfile.unlockedArgonCredits : undefined;

  const realCreationTime =
    parseSafeIso(fbUser.metadata?.creationTime) || firestoreCreatedAtIso || '';
  const realLastSignInTime =
    parseSafeIso(fbUser.metadata?.lastSignInTime) || new Date().toISOString();

  const syncedServerAccount = await syncFirebaseUserWithBackend(
    fbUser,
    savedClass,
    savedStream,
    false
  );
  if (syncedServerAccount) {
    return {
      ...syncedServerAccount,
      id: uid,
      email,
      fullName: savedName || syncedServerAccount.fullName || fallbackName,
      preferredClass: savedClass,
      preferredStream: savedStream || syncedServerAccount.preferredStream,
      targetExam: savedTargetExam || syncedServerAccount.targetExam,
      schoolName: savedSchool || syncedServerAccount.schoolName,
      bio: savedBio || syncedServerAccount.bio,
      learningGoals: savedGoals || syncedServerAccount.learningGoals,
      unlockedArgonCredits: savedCredits ?? syncedServerAccount.unlockedArgonCredits,
      emailVerified: Boolean(fbUser.emailVerified),
      role: isSuperAdmin ? 'admin' : syncedServerAccount.role || userRole,
      createdAt: realCreationTime || syncedServerAccount.createdAt,
      lastActiveAt: realLastSignInTime || syncedServerAccount.lastActiveAt,
      authProvider: 'Google',
    };
  }

  return {
    id: uid,
    email,
    fullName: savedName,
    emailVerified: Boolean(fbUser.emailVerified),
    role: userRole,
    preferredClass: savedClass,
    preferredStream: savedStream,
    targetExam: savedTargetExam,
    schoolName: savedSchool,
    bio: savedBio,
    learningGoals: savedGoals,
    unlockedArgonCredits: savedCredits,
    photoURL: fbUser.photoURL || undefined,
    createdAt: realCreationTime,
    lastActiveAt: realLastSignInTime,
    authProvider: 'Google',
  };
}

export async function registerWithEmailAndPassword(params: {
  email: string;
  password: string;
  fullName: string;
  preferredClass: ClassNumber;
  preferredStream?: string;
}): Promise<UserAccount> {
  const cleanEmail = params.email.trim().toLowerCase();
  const cleanName = params.fullName.trim().slice(0, 120);

  const cred = await createUserWithEmailAndPassword(
    auth,
    cleanEmail,
    params.password
  );
  const fbUser = cred.user;

  if (cleanName) {
    await updateProfile(fbUser, { displayName: cleanName }).catch(() => {});
  }

  // Send genuine Firebase email verification link
  await sendEmailVerification(fbUser).catch(() => {});

  await ensureVerifiedFirestoreUserProfile(
    fbUser,
    params.preferredClass,
    cleanName,
    params.preferredStream
  );

  const uid = sanitizeFirestoreId(fbUser.uid);
  const realCreationTime =
    parseSafeIso(fbUser.metadata?.creationTime) || new Date().toISOString();
  const realLastSignInTime =
    parseSafeIso(fbUser.metadata?.lastSignInTime) || realCreationTime;
  const isSuperAdmin =
    cleanEmail === DEFAULT_SUPER_ADMIN_EMAIL.toLowerCase() && fbUser.emailVerified;

  const syncedServerAccount = await syncFirebaseUserWithBackend(
    fbUser,
    params.preferredClass,
    params.preferredStream,
    false
  );

  return {
    ...(syncedServerAccount || {}),
    id: uid,
    email: cleanEmail,
    fullName: cleanName || cleanEmail.split('@')[0],
    emailVerified: Boolean(fbUser.emailVerified),
    role: isSuperAdmin ? 'admin' : 'user',
    preferredClass: params.preferredClass,
    preferredStream: params.preferredStream,
    createdAt: realCreationTime,
    lastActiveAt: realLastSignInTime,
    authProvider: 'Email/Password',
  };
}

export async function loginWithEmailAndPassword(params: {
  email: string;
  password: string;
  preferredClass?: ClassNumber;
}): Promise<UserAccount> {
  const cleanEmail = params.email.trim().toLowerCase();
  const cred = await signInWithEmailAndPassword(
    auth,
    cleanEmail,
    params.password
  );
  const fbUser = cred.user;

  // Reload from Firebase Auth server so emailVerified reflects latest state
  await reload(fbUser).catch(() => {});
  if (fbUser.emailVerified) {
    await getSafeIdToken(fbUser, false).catch(() => {});
  }

  const uid = sanitizeFirestoreId(fbUser.uid);
  const fallbackName = (
    fbUser.displayName ||
    cleanEmail.split('@')[0] ||
    'SmartStudy Student'
  ).slice(0, 120);
  const defaultClass = params.preferredClass || 10;

  const { userRole, firestoreCreatedAtIso, existingProfile } =
    await ensureVerifiedFirestoreUserProfile(fbUser, defaultClass, fallbackName);

  const savedName = String(existingProfile?.displayName || fallbackName).trim();
  const savedClass = (Number(existingProfile?.preferredClass) || defaultClass) as ClassNumber;
  const savedStream = existingProfile?.preferredStream ? String(existingProfile.preferredStream) : undefined;
  const savedTargetExam = existingProfile?.targetExam ? String(existingProfile.targetExam) : undefined;
  const savedSchool = existingProfile?.schoolName ? String(existingProfile.schoolName) : undefined;
  const savedBio = existingProfile?.bio ? String(existingProfile.bio) : undefined;
  const savedGoals = existingProfile?.learningGoals ? String(existingProfile.learningGoals) : undefined;
  const savedCredits = typeof existingProfile?.unlockedArgonCredits === 'number' ? existingProfile.unlockedArgonCredits : undefined;

  const realCreationTime =
    parseSafeIso(fbUser.metadata?.creationTime) || firestoreCreatedAtIso || '';
  const realLastSignInTime =
    parseSafeIso(fbUser.metadata?.lastSignInTime) || new Date().toISOString();

  const syncedServerAccount = await syncFirebaseUserWithBackend(
    fbUser,
    savedClass,
    savedStream,
    false
  );

  const isSuperAdmin =
    cleanEmail === DEFAULT_SUPER_ADMIN_EMAIL.toLowerCase() && fbUser.emailVerified;

  if (syncedServerAccount) {
    return {
      ...syncedServerAccount,
      id: uid,
      email: cleanEmail,
      fullName: savedName || syncedServerAccount.fullName || fallbackName,
      preferredClass: savedClass,
      preferredStream: savedStream || syncedServerAccount.preferredStream,
      targetExam: savedTargetExam || syncedServerAccount.targetExam,
      schoolName: savedSchool || syncedServerAccount.schoolName,
      bio: savedBio || syncedServerAccount.bio,
      learningGoals: savedGoals || syncedServerAccount.learningGoals,
      unlockedArgonCredits: savedCredits ?? syncedServerAccount.unlockedArgonCredits,
      emailVerified: Boolean(fbUser.emailVerified),
      role: isSuperAdmin ? 'admin' : syncedServerAccount.role || userRole,
      createdAt: realCreationTime || syncedServerAccount.createdAt,
      lastActiveAt: realLastSignInTime || syncedServerAccount.lastActiveAt,
      authProvider: 'Email/Password',
    };
  }

  return {
    id: uid,
    email: cleanEmail,
    fullName: savedName,
    emailVerified: Boolean(fbUser.emailVerified),
    role: isSuperAdmin ? 'admin' : userRole,
    preferredClass: savedClass,
    preferredStream: savedStream,
    targetExam: savedTargetExam,
    schoolName: savedSchool,
    bio: savedBio,
    learningGoals: savedGoals,
    unlockedArgonCredits: savedCredits,
    createdAt: realCreationTime,
    lastActiveAt: realLastSignInTime,
    authProvider: 'Email/Password',
  };
}

export async function resendVerificationEmailForCurrentUser(): Promise<{
  alreadyVerified: boolean;
}> {
  const fbUser = auth.currentUser;
  if (!fbUser) {
    throw new Error(
      'Your authentication session has expired. Please sign in again to resend the verification link.'
    );
  }
  await reload(fbUser);
  if (fbUser.emailVerified) {
    await getSafeIdToken(fbUser, false);
    return { alreadyVerified: true };
  }
  await sendEmailVerification(fbUser);
  return { alreadyVerified: false };
}

export async function recheckCurrentUserEmailVerification(
  preferredClass: ClassNumber = 10,
  preferredStream?: string
): Promise<UserAccount> {
  const fbUser = auth.currentUser;
  if (!fbUser) {
    throw new Error(
      'Your authentication session has expired. Please sign in again to check your verification status.'
    );
  }
  await reload(fbUser);
  await getSafeIdToken(fbUser, false);

  const uid = sanitizeFirestoreId(fbUser.uid);
  const cleanEmail = (fbUser.email || '').trim().toLowerCase();
  const fallbackName = (
    fbUser.displayName ||
    cleanEmail.split('@')[0] ||
    'SmartStudy Student'
  ).slice(0, 120);

  const { userRole, firestoreCreatedAtIso, existingProfile } =
    await ensureVerifiedFirestoreUserProfile(fbUser, preferredClass, fallbackName);

  const savedName = String(existingProfile?.displayName || fallbackName).trim();
  const savedClass = (Number(existingProfile?.preferredClass) || preferredClass) as ClassNumber;
  const savedStream = existingProfile?.preferredStream ? String(existingProfile.preferredStream) : preferredStream;

  const realCreationTime =
    parseSafeIso(fbUser.metadata?.creationTime) || firestoreCreatedAtIso || '';
  const realLastSignInTime =
    parseSafeIso(fbUser.metadata?.lastSignInTime) || new Date().toISOString();

  const syncedServerAccount = await syncFirebaseUserWithBackend(
    fbUser,
    savedClass,
    savedStream,
    false
  );

  const isSuperAdmin =
    cleanEmail === DEFAULT_SUPER_ADMIN_EMAIL.toLowerCase() && fbUser.emailVerified;

  const provider: UserAccount['authProvider'] = fbUser.providerData.some(
    (p) => p.providerId === 'google.com'
  )
    ? 'Google'
    : 'Email/Password';

  return {
    ...(syncedServerAccount || {}),
    id: uid,
    email: cleanEmail,
    fullName: savedName || syncedServerAccount?.fullName || fallbackName,
    emailVerified: Boolean(fbUser.emailVerified),
    role: isSuperAdmin ? 'admin' : syncedServerAccount?.role || userRole,
    preferredClass: savedClass,
    preferredStream: savedStream,
    createdAt: realCreationTime || syncedServerAccount?.createdAt || '',
    lastActiveAt: realLastSignInTime,
    authProvider: provider,
  };
}

export async function signOutFirebaseAccount(): Promise<void> {
  try {
    await signOut(auth);
  } catch (err) {
    console.warn('Sign-out notice:', err);
  }
}

export async function saveUserProfileToFirestore(
  account: UserAccount
): Promise<void> {
  if (!canUseFirestoreForCurrentUser() || !auth.currentUser || auth.currentUser.uid !== account.id) {
    return;
  }
  const uid = sanitizeFirestoreId(account.id);
  const path = `users/${uid}`;
  const userDocRef = doc(db, 'users', uid);

  try {
    const snap = await getDoc(userDocRef);
    const updatePayload: Record<string, any> = {
      displayName: (account.fullName || 'SmartStudy Student').trim().slice(0, 120),
      preferredClass: account.preferredClass || 10,
      updatedAt: serverTimestamp(),
    };
    if (account.preferredStream !== undefined) {
      updatePayload.preferredStream = String(account.preferredStream).slice(0, 120);
    }
    if (account.targetExam !== undefined) {
      updatePayload.targetExam = String(account.targetExam).slice(0, 160);
    }
    if (account.schoolName !== undefined) {
      updatePayload.schoolName = String(account.schoolName).slice(0, 160);
    }
    if (account.bio !== undefined) {
      updatePayload.bio = String(account.bio).slice(0, 1000);
    }
    if (account.learningGoals !== undefined) {
      updatePayload.learningGoals = String(account.learningGoals).slice(0, 1000);
    }
    if (typeof account.unlockedArgonCredits === 'number') {
      updatePayload.unlockedArgonCredits = Math.max(0, Math.floor(account.unlockedArgonCredits));
    }

    if (!snap.exists()) {
      await setDoc(userDocRef, {
        uid,
        email: (account.email || auth.currentUser.email || '').trim().toLowerCase().slice(0, 254),
        ...updatePayload,
        bookmarkedChapterIds: [],
        completedChapterIds: [],
        readTopicIds: [],
        learnedFlashcardIds: [],
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(userDocRef, updatePayload);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function syncUserProgressToFirestore(params: {
  uid: string;
  displayName: string;
  preferredClass: ClassNumber;
  bookmarkedChapterIds: string[];
  completedChapterIds: string[];
  readTopicIds: string[];
  learnedFlashcardIds: string[];
  role?: UserRole;
}): Promise<void> {
  if (!canUseFirestoreForCurrentUser() || !auth.currentUser || auth.currentUser.uid !== params.uid) {
    return;
  }
  const uid = sanitizeFirestoreId(params.uid);
  const path = `users/${uid}`;
  const userDocRef = doc(db, 'users', uid);

  try {
    const snap = await getDoc(userDocRef);
    if (!snap.exists()) {
      await setDoc(userDocRef, {
        uid,
        email: (auth.currentUser.email || '').trim().toLowerCase().slice(0, 254),
        displayName: (params.displayName || 'SmartStudy Student').slice(0, 120),
        preferredClass: params.preferredClass,
        bookmarkedChapterIds: boundStringArray(params.bookmarkedChapterIds, 100),
        completedChapterIds: boundStringArray(params.completedChapterIds, 100),
        readTopicIds: boundStringArray(params.readTopicIds, 200),
        learnedFlashcardIds: boundStringArray(params.learnedFlashcardIds, 200),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existing = snap.data() || {};
      const mergedBookmarks = Array.from(
        new Set([
          ...(Array.isArray(existing.bookmarkedChapterIds) ? existing.bookmarkedChapterIds : []),
          ...params.bookmarkedChapterIds,
        ])
      );
      const mergedCompleted = Array.from(
        new Set([
          ...(Array.isArray(existing.completedChapterIds) ? existing.completedChapterIds : []),
          ...params.completedChapterIds,
        ])
      );
      const mergedReadTopics = Array.from(
        new Set([
          ...(Array.isArray(existing.readTopicIds) ? existing.readTopicIds : []),
          ...params.readTopicIds,
        ])
      );
      const mergedFlashcards = Array.from(
        new Set([
          ...(Array.isArray(existing.learnedFlashcardIds) ? existing.learnedFlashcardIds : []),
          ...params.learnedFlashcardIds,
        ])
      );
      await updateDoc(userDocRef, {
        displayName: existing.displayName || (params.displayName || 'SmartStudy Student').slice(0, 120),
        preferredClass: existing.preferredClass || params.preferredClass,
        bookmarkedChapterIds: boundStringArray(mergedBookmarks, 100),
        completedChapterIds: boundStringArray(mergedCompleted, 100),
        readTopicIds: boundStringArray(mergedReadTopics, 200),
        learnedFlashcardIds: boundStringArray(mergedFlashcards, 200),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export function isAccountPremium(user?: Partial<UserAccount> | null): boolean {
  if (!user) return false;
  const effectivePlan = user.plan || user.subscriptionPlan;
  if (effectivePlan !== 'premium') return false;
  if (
    user.subscriptionStatus === 'inactive' ||
    user.subscriptionStatus === 'expired' ||
    user.subscriptionStatus === 'cancelled'
  ) {
    return false;
  }
  if (user.subscriptionEndAt) {
    const endMs = Date.parse(user.subscriptionEndAt);
    if (!Number.isNaN(endMs) && endMs <= Date.now()) {
      return false;
    }
  }
  return true;
}

export async function fetchAllUsersFromFirestore(): Promise<UserAccount[]> {
  if (!canUseFirestoreForCurrentUser()) return [];
  try {
    const usersCol = collection(db, 'users');
    const snap = await getDocs(usersCol);
    const users: UserAccount[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      const email = String(data.email || '').trim().toLowerCase();
      if (!email) return;
      const isSuper = email === DEFAULT_SUPER_ADMIN_EMAIL.toLowerCase();
      const rawPlan = data.plan || data.subscriptionPlan;
      const explicitPlan: 'free' | 'premium' | undefined =
        rawPlan === 'premium'
          ? 'premium'
          : rawPlan === 'free'
          ? 'free'
          : undefined;
      const explicitStatus: UserAccount['subscriptionStatus'] =
        data.subscriptionStatus === 'active' ||
        data.subscriptionStatus === 'inactive' ||
        data.subscriptionStatus === 'expired' ||
        data.subscriptionStatus === 'cancelled'
          ? data.subscriptionStatus
          : explicitPlan === 'premium'
          ? 'active'
          : explicitPlan === 'free'
          ? 'inactive'
          : undefined;
      users.push({
        id: docSnap.id,
        email,
        fullName: String(data.displayName || email.split('@')[0]),
        role: isSuper ? 'admin' : (data.role as UserRole) || 'user',
        ...(explicitPlan
          ? { plan: explicitPlan, subscriptionPlan: explicitPlan }
          : {}),
        ...(explicitStatus ? { subscriptionStatus: explicitStatus } : {}),
        subscriptionStartAt: data.subscriptionStartAt
          ? String(data.subscriptionStartAt)
          : null,
        subscriptionEndAt: data.subscriptionEndAt
          ? String(data.subscriptionEndAt)
          : null,
        preferredClass: (data.preferredClass as ClassNumber) || 10,
        createdAt:
          data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : '',
        lastActiveAt:
          data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : undefined,
        authProvider: 'Google Sign-In (Firebase Auth & Firestore)',
      });
    });
    return users;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'users');
    return [];
  }
}

export async function updateUserRoleInFirestore(
  uid: string,
  newRole: UserRole
): Promise<void> {
  if (!canUseFirestoreForCurrentUser()) return;
  const cleanUid = sanitizeFirestoreId(uid);
  const userDocRef = doc(db, 'users', cleanUid);
  try {
    await setDoc(
      userDocRef,
      {
        uid: cleanUid,
        role: newRole,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${cleanUid}`);
  }
}

export async function updateUserPlanInFirestore(
  uid: string,
  plan: 'free' | 'premium',
  durationDays: number = 30
): Promise<void> {
  if (!canUseFirestoreForCurrentUser()) return;
  const cleanUid = sanitizeFirestoreId(uid);
  const userDocRef = doc(db, 'users', cleanUid);
  const now = new Date();
  try {
    if (plan === 'premium') {
      const end = new Date(
        now.getTime() + Math.max(1, durationDays) * 24 * 60 * 60 * 1000
      );
      await setDoc(
        userDocRef,
        {
          uid: cleanUid,
          plan: 'premium',
          subscriptionPlan: 'premium',
          subscriptionStatus: 'active',
          subscriptionStartAt: now.toISOString(),
          subscriptionEndAt: end.toISOString(),
          subscriptionProvider: 'admin_grant',
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } else {
      await setDoc(
        userDocRef,
        {
          uid: cleanUid,
          plan: 'free',
          subscriptionPlan: 'free',
          subscriptionStatus: 'inactive',
          subscriptionEndAt: now.toISOString(),
          subscriptionProvider: null,
          subscriptionReference: null,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${cleanUid}`);
  }
}

export async function logAppActivityToFirestore(
  activity: Omit<AppActivityItem, 'id'>
): Promise<string> {
  const activityId = `act_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  if (!canUseFirestoreForCurrentUser()) {
    return activityId;
  }
  try {
    const actRef = doc(db, 'appActivities', activityId);
    await setDoc(actRef, {
      ...activity,
      id: activityId,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `appActivities/${activityId}`);
  }
  return activityId;
}

export async function fetchAppActivitiesFromFirestore(
  maxItems: number = 100
): Promise<AppActivityItem[]> {
  if (!canUseFirestoreForCurrentUser()) return [];
  try {
    const actCol = collection(db, 'appActivities');
    const q = query(actCol, orderBy('createdAt', 'desc'), limit(maxItems));
    const snap = await getDocs(q);
    const items: AppActivityItem[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      items.push({
        id: docSnap.id,
        userId: String(d.userId || ''),
        userEmail: String(d.userEmail || ''),
        userName: String(d.userName || ''),
        userRole: d.userRole as UserRole | undefined,
        category: (d.category || 'Study') as any,
        action: String(d.action || ''),
        details: String(d.details || ''),
        timestamp: d.createdAt?.toDate
          ? d.createdAt.toDate().toISOString()
          : (d.timestamp || new Date().toISOString()),
      });
    });
    return items;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'appActivities');
    return [];
  }
}

export function subscribeToAllAppActivities(
  onActivities: (items: AppActivityItem[]) => void
) {
  if (!canUseFirestoreForCurrentUser()) return () => {};
  try {
    const actCol = collection(db, 'appActivities');
    const q = query(actCol, orderBy('createdAt', 'desc'), limit(50));
    return onSnapshot(
      q,
      (snap) => {
        const items: AppActivityItem[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          items.push({
            id: docSnap.id,
            userId: String(d.userId || ''),
            userEmail: String(d.userEmail || ''),
            userName: String(d.userName || ''),
            userRole: d.userRole as UserRole | undefined,
            category: (d.category || 'Study') as any,
            action: String(d.action || ''),
            details: String(d.details || ''),
            timestamp: d.createdAt?.toDate
              ? d.createdAt.toDate().toISOString()
              : (d.timestamp || new Date().toISOString()),
          });
        });
        if (items.length > 0) {
          onActivities(items);
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'appActivities');
      }
    );
  } catch {
    return () => {};
  }
}

export async function saveStudyTaskToFirestore(
  uid: string,
  task: StudyTask
): Promise<void> {
  if (!canUseFirestoreForCurrentUser() || !auth.currentUser || auth.currentUser.uid !== uid) {
    return;
  }
  const cleanUid = sanitizeFirestoreId(uid);
  const cleanTaskId = sanitizeFirestoreId(task.id);
  const path = `users/${cleanUid}/studyTasks/${cleanTaskId}`;
  const taskRef = doc(db, 'users', cleanUid, 'studyTasks', cleanTaskId);

  try {
    const snap = await getDoc(taskRef);
    const payload = {
      uid: cleanUid,
      title: task.title.trim().slice(0, 200) || 'Study Session',
      subjectId: task.subjectId.trim().slice(0, 64) || 'math',
      classNum: task.classNum,
      dueDate: task.dueDate.slice(0, 10),
      dueTime: (task.dueTime || '').slice(0, 10),
      priority: ['High', 'Medium', 'Low'].includes(task.priority)
        ? task.priority
        : 'Medium',
      completed: Boolean(task.completed),
      reminderEnabled: task.reminderEnabled !== false,
    };

    if (!snap.exists()) {
      await setDoc(taskRef, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(taskRef, {
        title: payload.title,
        subjectId: payload.subjectId,
        classNum: payload.classNum,
        dueDate: payload.dueDate,
        dueTime: payload.dueTime,
        priority: payload.priority,
        completed: payload.completed,
        reminderEnabled: payload.reminderEnabled,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteStudyTaskFromFirestore(
  uid: string,
  taskId: string
): Promise<void> {
  if (!canUseFirestoreForCurrentUser() || !auth.currentUser || auth.currentUser.uid !== uid) {
    return;
  }
  const cleanUid = sanitizeFirestoreId(uid);
  const cleanTaskId = sanitizeFirestoreId(taskId);
  const path = `users/${cleanUid}/studyTasks/${cleanTaskId}`;
  try {
    await deleteDoc(doc(db, 'users', cleanUid, 'studyTasks', cleanTaskId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchStudyTasksFromFirestore(
  uid: string
): Promise<StudyTask[]> {
  if (!canUseFirestoreForCurrentUser() || !auth.currentUser || auth.currentUser.uid !== uid) {
    return [];
  }
  const cleanUid = sanitizeFirestoreId(uid);
  const path = `users/${cleanUid}/studyTasks`;
  try {
    const taskCol = collection(db, 'users', cleanUid, 'studyTasks');
    const snap = await getDocs(taskCol);
    const tasks: StudyTask[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      tasks.push({
        id: docSnap.id,
        title: String(d.title || 'Study Session'),
        description: String(d.description || ''),
        subjectId: String(d.subjectId || 'math'),
        chapterId: d.chapterId ? String(d.chapterId) : undefined,
        classNum: (d.classNum as ClassNumber) || 10,
        dueDate: String(d.dueDate || new Date().toISOString().slice(0, 10)),
        dueTime: d.dueTime ? String(d.dueTime) : undefined,
        durationMinutes: typeof d.durationMinutes === 'number' ? d.durationMinutes : 45,
        priority: (['High', 'Medium', 'Low'].includes(d.priority) ? d.priority : 'Medium') as any,
        completed: Boolean(d.completed),
        reminderEnabled: d.reminderEnabled !== false,
        createdAt: String(d.createdAt || new Date().toISOString()),
      });
    });
    return tasks;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
    return [];
  }
}

export async function fetchFirestoreUserProfile(uid: string): Promise<{
  displayName?: string;
  preferredClass?: ClassNumber;
  preferredStream?: string;
  targetExam?: string;
  schoolName?: string;
  bio?: string;
  learningGoals?: string;
  unlockedArgonCredits?: number;
  role?: UserRole;
  plan?: 'free' | 'premium';
  subscriptionStatus?: 'active' | 'inactive' | 'expired' | 'cancelled';
  subscriptionStartAt?: string;
  subscriptionEndAt?: string;
  bookmarkedChapterIds?: string[];
  completedChapterIds?: string[];
  readTopicIds?: string[];
  learnedFlashcardIds?: string[];
} | null> {
  if (!canUseFirestoreForCurrentUser() || !auth.currentUser || auth.currentUser.uid !== uid) {
    return null;
  }
  const cleanUid = sanitizeFirestoreId(uid);
  const path = `users/${cleanUid}`;
  try {
    const snap = await getDoc(doc(db, 'users', cleanUid));
    if (snap.exists()) {
      return snap.data() as any;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
  return null;
}

export async function saveRpgProfileToFirestore(
  uid: string,
  profile: Record<string, any>
): Promise<void> {
  if (!canUseFirestoreForCurrentUser() || !auth.currentUser || auth.currentUser.uid !== uid) return;
  const cleanUid = sanitizeFirestoreId(uid);
  try {
    await setDoc(doc(db, 'users', cleanUid, 'rpgProfile', 'main'), {
      ...profile,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${cleanUid}/rpgProfile/main`);
  }
}

export async function fetchRpgProfileFromFirestore(
  uid: string
): Promise<Record<string, any> | null> {
  if (!canUseFirestoreForCurrentUser() || !auth.currentUser || auth.currentUser.uid !== uid) return null;
  const cleanUid = sanitizeFirestoreId(uid);
  try {
    const snap = await getDoc(doc(db, 'users', cleanUid, 'rpgProfile', 'main'));
    if (snap.exists()) {
      return snap.data();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `users/${cleanUid}/rpgProfile/main`);
  }
  return null;
}

export async function saveDailyUsageToFirestore(
  uid: string,
  usage: Record<string, any>
): Promise<void> {
  if (!canUseFirestoreForCurrentUser() || !auth.currentUser || auth.currentUser.uid !== uid) return;
  const cleanUid = sanitizeFirestoreId(uid);
  try {
    await setDoc(doc(db, 'users', cleanUid, 'dailyUsage', 'today'), {
      ...usage,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${cleanUid}/dailyUsage/today`);
  }
}

export async function fetchDailyUsageFromFirestore(
  uid: string
): Promise<Record<string, any> | null> {
  if (!canUseFirestoreForCurrentUser() || !auth.currentUser || auth.currentUser.uid !== uid) return null;
  const cleanUid = sanitizeFirestoreId(uid);
  try {
    const snap = await getDoc(doc(db, 'users', cleanUid, 'dailyUsage', 'today'));
    if (snap.exists()) {
      return snap.data();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `users/${cleanUid}/dailyUsage/today`);
  }
  return null;
}

export async function saveStudyDataToFirestore(
  uid: string,
  studyData: Record<string, any>
): Promise<void> {
  if (!canUseFirestoreForCurrentUser() || !auth.currentUser || auth.currentUser.uid !== uid) return;
  const cleanUid = sanitizeFirestoreId(uid);
  try {
    await setDoc(doc(db, 'users', cleanUid, 'studyData', 'main'), {
      ...studyData,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${cleanUid}/studyData/main`);
  }
}

export async function fetchStudyDataFromFirestore(
  uid: string
): Promise<Record<string, any> | null> {
  if (!canUseFirestoreForCurrentUser() || !auth.currentUser || auth.currentUser.uid !== uid) return null;
  const cleanUid = sanitizeFirestoreId(uid);
  try {
    const snap = await getDoc(doc(db, 'users', cleanUid, 'studyData', 'main'));
    if (snap.exists()) {
      return snap.data();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `users/${cleanUid}/studyData/main`);
  }
  return null;
}

export async function saveChatMessageToFirestore(
  uid: string,
  msg: ChatMessageItem
): Promise<void> {
  if (!canUseFirestoreForCurrentUser() || !auth.currentUser || auth.currentUser.uid !== uid) {
    return;
  }
  const cleanUid = sanitizeFirestoreId(uid);
  const cleanMsgId = sanitizeFirestoreId(msg.id);
  const path = `users/${cleanUid}/chatMessages/${cleanMsgId}`;
  try {
    await setDoc(doc(db, 'users', cleanUid, 'chatMessages', cleanMsgId), {
      uid: cleanUid,
      role: msg.role,
      text: msg.text.slice(0, 11900) || ' ',
      modelUsed: (msg.modelUsed || 'gemini-3.8-flash').slice(0, 80),
      tutorRole: (msg.tutorRole || 'clean_notes').slice(0, 80),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export function subscribeToFirebaseAuth(
  callback: (fbUser: FirebaseUser | null) => void
) {
  return onAuthStateChanged(auth, (fbUser) => {
    callback(fbUser);
  });
}

export function subscribeToFirestoreUserProfile(
  uid: string,
  onData: (data: {
    displayName?: string;
    preferredClass?: ClassNumber;
    preferredStream?: string;
    targetExam?: string;
    schoolName?: string;
    bio?: string;
    learningGoals?: string;
    unlockedArgonCredits?: number;
    role?: UserRole;
    plan?: 'free' | 'premium';
    subscriptionStatus?: 'active' | 'inactive' | 'expired' | 'cancelled';
    subscriptionStartAt?: string;
    subscriptionEndAt?: string;
    bookmarkedChapterIds?: string[];
    completedChapterIds?: string[];
    readTopicIds?: string[];
    learnedFlashcardIds?: string[];
  }) => void
) {
  if (!canUseFirestoreForCurrentUser()) return () => {};
  const cleanUid = sanitizeFirestoreId(uid);
  const path = `users/${cleanUid}`;
  return onSnapshot(
    doc(db, 'users', cleanUid),
    (snap) => {
      if (snap.exists()) {
        onData(snap.data() as Record<string, unknown>);
      }
    },
    (err) => {
      handleFirestoreError(err, OperationType.GET, path);
    }
  );
}

export function subscribeToFirestoreChatMessages(
  uid: string,
  onMessages: (msgs: ChatMessageItem[]) => void
) {
  if (!canUseFirestoreForCurrentUser()) return () => {};
  const cleanUid = sanitizeFirestoreId(uid);
  const path = `users/${cleanUid}/chatMessages`;
  const q = query(
    collection(db, 'users', cleanUid, 'chatMessages'),
    orderBy('createdAt', 'asc'),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: ChatMessageItem[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data();
        if (d.uid === cleanUid) {
          items.push({
            id: docSnap.id,
            role: d.role === 'user' ? 'user' : 'model',
            text: String(d.text || ''),
            timestamp: new Date().toISOString(),
            modelUsed: String(d.modelUsed || 'gemini-3.8-flash'),
            tutorRole: (d.tutorRole || 'clean_notes') as TutorPersonaRole,
          });
        }
      });
      if (items.length > 0) {
        onMessages(items);
      }
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  );
}
