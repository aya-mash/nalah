import admin from 'firebase-admin';
import { readFileSync } from 'fs';

// Initialize Firebase Admin
const serviceAccount = JSON.parse(
  readFileSync('./serviceAccountKey.json', 'utf8')
);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  storageBucket: 'nalah-8156d.firebasestorage.app'
});

const bucket = admin.storage().bucket();

console.log('Attempting to create/access storage bucket...');

bucket.exists()
  .then(([exists]) => {
    if (exists) {
      console.log('✅ Storage bucket already exists!');
    } else {
      console.log('⚠️ Bucket does not exist. Creating...');
      return bucket.create();
    }
  })
  .then(() => {
    console.log('✅ Storage bucket is ready!');
    console.log('Now run: firebase deploy --only storage');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error:', error.message);
    console.log('\n📌 Alternative: Use gcloud CLI');
    console.log('Run: gcloud storage buckets create gs://nalah-8156d.firebasestorage.app --project=nalah-8156d --location=us-central1');
    process.exit(1);
  });
