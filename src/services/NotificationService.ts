import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { PrayerTimes } from 'adhan';
import { NotificationPreferences } from './StorageService';

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
    }),
});

export const NotificationService = {
    async requestPermissions() {
        if (Platform.OS === 'android') {
            await Notifications.setNotificationChannelAsync('prayer-times', {
                name: 'Prayer Times',
                importance: Notifications.AndroidImportance.HIGH,
                sound: 'default',
            });
        }
        const { status } = await Notifications.requestPermissionsAsync();
        return status === 'granted';
    },

    async cancelAllNotifications() {
        await Notifications.cancelAllScheduledNotificationsAsync();
    },

    async scheduleNotification(title: string, body: string, date: Date) {
        if (date <= new Date()) return; // Don't schedule in past

        await Notifications.scheduleNotificationAsync({
            content: {
                title,
                body,
                sound: 'default',
            },
            trigger: {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: date,
            },
        });
    },

    async schedulePrayerNotifications(prayerTimes: PrayerTimes, preferences: NotificationPreferences) {
        // We don't cancel all here because we might want to keep future ones if we schedule multiple days
        // But for MVP, let's assume we refresh daily.
        // Actually, safer to cancel all to avoid duplicates if logic is simple.
        await this.cancelAllNotifications();

        const prayers = [
            { name: 'Fajr', time: prayerTimes.fajr },
            { name: 'Sunrise', time: prayerTimes.sunrise }, // Usually no notification for sunrise, but user might want it? PRD says "Sunrise: [no toggle]" in UI example. So maybe skip.
            { name: 'Dhuhr', time: prayerTimes.dhuhr },
            { name: 'Asr', time: prayerTimes.asr },
            { name: 'Maghrib', time: prayerTimes.maghrib },
            { name: 'Isha', time: prayerTimes.isha },
        ];

        for (const prayer of prayers) {
            if (prayer.name === 'Sunrise') continue; // Skip sunrise notification as per UI example implication (no toggle)

            if (preferences[prayer.name]) {
                await this.scheduleNotification(
                    `Time for ${prayer.name}`,
                    `It is now time for ${prayer.name} prayer.`,
                    prayer.time
                );
            }
        }
    }
};
