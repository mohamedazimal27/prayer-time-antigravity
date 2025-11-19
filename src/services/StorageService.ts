import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UserSettings {
    calculationMethod: string | null; // null means auto
    madhab: 'hanafi' | 'shafi';
}

export interface NotificationPreferences {
    [key: string]: boolean; // prayer name -> enabled
}

const KEYS = {
    SETTINGS: 'user_settings',
    NOTIFICATIONS: 'notification_preferences',
};

export const StorageService = {
    async saveSettings(settings: UserSettings): Promise<void> {
        await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
    },

    async getSettings(): Promise<UserSettings | null> {
        const data = await AsyncStorage.getItem(KEYS.SETTINGS);
        return data ? JSON.parse(data) : null;
    },

    async saveNotificationPreferences(prefs: NotificationPreferences): Promise<void> {
        await AsyncStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(prefs));
    },

    async getNotificationPreferences(): Promise<NotificationPreferences | null> {
        const data = await AsyncStorage.getItem(KEYS.NOTIFICATIONS);
        return data ? JSON.parse(data) : null;
    }
};
