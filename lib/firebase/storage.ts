import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from './config';

export const uploadPromoterImage = async (
  uid: string, 
  file: File, 
  type: 'face' | 'body'
): Promise<string> => {
  const extension = file.name.split('.').pop();
  const fileName = `${uid}_${type}.${extension}`;
  const storageRef = ref(storage, `promoters/${uid}/${fileName}`);
  
  await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(storageRef);
  
  return downloadURL;
};
