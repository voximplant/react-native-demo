import AsyncStorage from '@react-native-async-storage/async-storage';

const DESTINATION_KEY = 'call.destination';

export const loadCallDestination = async (): Promise<string> => {
  const value = await AsyncStorage.getItem(DESTINATION_KEY);
  return value ?? '';
};

export const saveCallDestination = (destination: string): Promise<void> =>
  AsyncStorage.setItem(DESTINATION_KEY, destination);