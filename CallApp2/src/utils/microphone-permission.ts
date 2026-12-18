import { requestRecordingPermissionsAsync } from 'expo-audio';

export const ensureMicrophonePermission = async (): Promise<boolean> => {
  const { granted } = await requestRecordingPermissionsAsync();
  return granted;
};