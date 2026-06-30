import admin from 'firebase-admin';
import path from 'path';
import fs from 'fs';
import { config } from '../config';

let firebaseApp: admin.app.App;

export function initializeFirebase(): admin.app.App {
  if (firebaseApp) return firebaseApp;

  const serviceAccountPath = config.firebase.serviceAccountPath;
  const serviceAccountJson = config.firebase.serviceAccountJson;

  if (serviceAccountJson) {
    firebaseApp = admin.initializeApp({
      credential: admin.credential.cert(JSON.parse(serviceAccountJson)),
      databaseURL: config.firebase.databaseURL,
      storageBucket: config.firebase.storageBucket,
    });
  } else if (serviceAccountPath) {
    const resolvedPath = path.isAbsolute(serviceAccountPath)
      ? serviceAccountPath
      : path.resolve(__dirname, '../../', serviceAccountPath);
    if (fs.existsSync(resolvedPath)) {
      const serviceAccount = JSON.parse(fs.readFileSync(resolvedPath, 'utf-8'));
      firebaseApp = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        databaseURL: config.firebase.databaseURL,
        storageBucket: config.firebase.storageBucket,
      });
    } else {
      firebaseApp = admin.initializeApp({
        credential: admin.credential.applicationDefault(),
        databaseURL: config.firebase.databaseURL,
        storageBucket: config.firebase.storageBucket,
      });
    }
  } else {
    firebaseApp = admin.initializeApp({
      projectId: 'event-management-demo',
    });
  }

  return firebaseApp;
}

export function getFirestore(): admin.firestore.Firestore {
  return initializeFirebase().firestore();
}

export function getAuth(): admin.auth.Auth {
  return initializeFirebase().auth();
}

export function getStorage(): admin.storage.Storage {
  return initializeFirebase().storage();
}

export { admin };
