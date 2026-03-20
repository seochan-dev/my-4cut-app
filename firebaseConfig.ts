import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getStorage, FirebaseStorage } from 'firebase/storage';
import { getFirestore, Firestore } from 'firebase/firestore';

// Firebase 설정 정보
// Firebase Console (https://console.firebase.google.com/)에서 프로젝트 설정 > 일반 탭으로 이동하여
// 웹 앱의 Firebase 구성(Config) 정보를 복사하여 아래에 붙여넣으세요.
const firebaseConfig = {
    apiKey: "AIzaSyAHMLcjW6vbCLtIIRP0Q2PY_2iKfnHEHKE",
    authDomain: "my-4cut-service.firebaseapp.com",
    projectId: "my-4cut-service",
    storageBucket: "my-4cut-service.firebasestorage.app",
    messagingSenderId: "186841278986",
    appId: "1:186841278986:web:6878d6155112041112cdf3",
    measurementId: "G-2FMQX4MQW2"
};

// Firebase 앱 초기화 (이미 초기화된 경우 재초기화 방지)
let app: FirebaseApp;
if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

// Firebase Storage 초기화
const storage: FirebaseStorage = getStorage(app);

// Firestore 초기화
const db: Firestore = getFirestore(app);

export { app, storage, db };
export default app;

