import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Set up how notifications appear when the app is open
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export async function registerForPushNotificationsAsync() {
  let token;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  if (Device.isDevice) {
      // 1. Get current permissions
      // 1. Get current permissions
    const existingPermissions = (await Notifications.getPermissionsAsync()) as any;
    let finalStatus = existingPermissions.status;
    
    // 2. If we don't have permission yet, ask for it
    if (finalStatus !== 'granted') {
      const requestPermissions = (await Notifications.requestPermissionsAsync()) as any;
      finalStatus = requestPermissions.status;
    }
      
      // 3. If they denied the request, stop here
      if (finalStatus !== 'granted') {
        console.log('Failed to get push token for push notification!');
        return;
      }
    
    if (finalStatus !== 'granted') {
      console.log('Failed to get push token for push notification!');
      return;
    }

    // Get the token
    token = (await Notifications.getExpoPushTokenAsync({
        // Optional: you can add your Expo project ID here if you face issues later
        // projectId: "your-project-id" 
    })).data;
    
    console.log("Expo Push Token:", token);
  } else {
    console.log('Must use physical device for Push Notifications');
  }

  return token;
}