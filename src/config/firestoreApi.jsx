const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;

export const FIRESTORE_BASE_URL = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;
