import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBtrzjxJv68Y0Oebai8kvcMgyvIcwI8EXw',
  authDomain: 'web-a00c1.firebaseapp.com',
  projectId: 'web-a00c1',
  storageBucket: 'web-a00c1.firebasestorage.app',
  messagingSenderId: '628068434106',
  appId: '1:628068434106:web:565c4b0f452cd514320283',
  measurementId: 'G-FTNGXF7P37',
};

const firebaseApp = initializeApp(firebaseConfig);

export const firestore = getFirestore(firebaseApp);
