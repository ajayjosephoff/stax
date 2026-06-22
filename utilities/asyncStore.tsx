import AsyncStorage from '@react-native-async-storage/async-storage';

const USER_DATA_KEY = 'USER_DATA';
const SEARCH_HISTORY_KEY = 'SEARCH_HISTORY';

export const saveUserData = async (userData: object) => {
  try {
    const jsonValue = JSON.stringify(userData);
    await AsyncStorage.setItem(USER_DATA_KEY, jsonValue);
    console.log('User data saved');
  } catch (error) {
    console.error('Failed to save user data:', error);
  }
};

export const getUserData = async (): Promise<object | null> => {
  try {
    const jsonValue = await AsyncStorage.getItem(USER_DATA_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (error) {
    console.error('Failed to get user data:', error);
    return null;
  }
};

export const clearUserData = async () => {
  try {
    await AsyncStorage.removeItem(USER_DATA_KEY);
    console.log('User data cleared');
  } catch (error) {
    console.error('Failed to clear user data:', error);
  }
};
