import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Platform, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SHADOWS } from '../constants/Theme';
import { LocationService, LocationData } from '../services/LocationService';
import { PrayerTimeService } from '../services/PrayerTimeService';
import { StorageService, UserSettings, NotificationPreferences } from '../services/StorageService';
import { NotificationService } from '../services/NotificationService';
import { PrayerTimes, Prayer } from 'adhan';
import { format } from 'date-fns';
import { PrayerRow } from '../components/PrayerRow';
import { SettingsModal } from './SettingsModal';
import { Ionicons } from '@expo/vector-icons';

export const HomeScreen: React.FC = () => {
    const [location, setLocation] = useState<LocationData | null>(null);
    const [prayerTimes, setPrayerTimes] = useState<PrayerTimes | null>(null);
    const [nextPrayer, setNextPrayer] = useState<string | null>(null);
    const [settings, setSettings] = useState<UserSettings>({ calculationMethod: null, madhab: 'shafi' });
    const [notificationPreferences, setNotificationPreferences] = useState<NotificationPreferences>({
        Fajr: true, Dhuhr: true, Asr: true, Maghrib: true, Isha: true
    });
    const [loading, setLoading] = useState(true);
    const [settingsVisible, setSettingsVisible] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            // Load settings
            const savedSettings = await StorageService.getSettings();
            if (savedSettings) setSettings(savedSettings);

            const savedPrefs = await StorageService.getNotificationPreferences();
            if (savedPrefs) setNotificationPreferences(savedPrefs);

            // Get Location
            const hasPermission = await LocationService.requestPermissions();
            if (!hasPermission) {
                Alert.alert("Permission Denied", "Location permission is required to calculate prayer times.");
                setLoading(false);
                return;
            }

            const loc = await LocationService.getCurrentLocation();
            setLocation(loc);

            if (loc) {
                calculateAndSchedule(loc, savedSettings || { calculationMethod: null, madhab: 'shafi' }, savedPrefs || notificationPreferences);
            }
        } catch (error) {
            console.error(error);
            Alert.alert("Error", "Failed to load data.");
        } finally {
            setLoading(false);
        }
    }, []);

    const calculateAndSchedule = (
        loc: LocationData,
        currentSettings: UserSettings,
        prefs: NotificationPreferences
    ) => {
        const date = new Date();
        const times = PrayerTimeService.calculateTimes(
            loc,
            date,
            currentSettings.calculationMethod,
            currentSettings.madhab
        );
        setPrayerTimes(times);

        // Determine next prayer
        const next = times.nextPrayer();
        // Map Adhan Prayer enum to string or use logic
        // Adhan returns 'fajr', 'sunrise', etc.
        setNextPrayer(next);

        // Schedule notifications
        NotificationService.requestPermissions().then(granted => {
            if (granted) {
                NotificationService.schedulePrayerNotifications(times, prefs);
            }
        });
    };

    useEffect(() => {
        loadData();
    }, [loadData]);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
            if (prayerTimes) {
                const next = prayerTimes.nextPrayer();
                setNextPrayer(next);
            }
        }, 60000); // Update every minute
        return () => clearInterval(timer);
    }, [prayerTimes]);

    const handleToggleNotification = async (prayerName: string, enabled: boolean) => {
        const newPrefs = { ...notificationPreferences, [prayerName]: enabled };
        setNotificationPreferences(newPrefs);
        await StorageService.saveNotificationPreferences(newPrefs);
        if (prayerTimes) {
            NotificationService.schedulePrayerNotifications(prayerTimes, newPrefs);
        }
    };

    const handleSettingsChange = async (newMethod: string | null, newMadhab: 'hanafi' | 'shafi') => {
        const newSettings = { calculationMethod: newMethod, madhab: newMadhab };
        setSettings(newSettings);
        await StorageService.saveSettings(newSettings);
        if (location) {
            calculateAndSchedule(location, newSettings, notificationPreferences);
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.primary} />
                <Text style={styles.loadingText}>Finding your location...</Text>
            </View>
        );
    }

    return (
        <View style={styles.mainContainer}>
            <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />

            {/* Header Background Block */}
            <View style={styles.headerBackground}>
                <SafeAreaView>
                    <View style={styles.headerContent}>
                        <View>
                            <Text style={styles.date}>{format(currentTime, 'EEEE, d MMMM')}</Text>
                            <Text style={styles.year}>{format(currentTime, 'yyyy')}</Text>
                            <View style={styles.locationContainer}>
                                <Ionicons name="location-sharp" size={16} color={COLORS.secondary} />
                                <Text style={styles.location}>
                                    {location?.city ? `${location.city}, ${location.countryCode}` : location?.countryCode || "Locating..."}
                                </Text>
                            </View>
                        </View>
                        <TouchableOpacity onPress={() => setSettingsVisible(true)} style={styles.settingsButton}>
                            <Ionicons name="settings-outline" size={24} color={COLORS.surface} />
                        </TouchableOpacity>
                    </View>
                </SafeAreaView>
            </View>

            <SafeAreaView style={styles.contentContainer}>
                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    {prayerTimes && (
                        <View style={styles.cardsContainer}>
                            <PrayerRow
                                name="Fajr"
                                time={prayerTimes.fajr}
                                isNext={nextPrayer === Prayer.Fajr}
                                notificationEnabled={notificationPreferences.Fajr}
                                onToggleNotification={(v) => handleToggleNotification('Fajr', v)}
                            />
                            <PrayerRow
                                name="Sunrise"
                                time={prayerTimes.sunrise}
                                isNext={nextPrayer === Prayer.Sunrise}
                                showToggle={false}
                            />
                            <PrayerRow
                                name="Dhuhr"
                                time={prayerTimes.dhuhr}
                                isNext={nextPrayer === Prayer.Dhuhr}
                                notificationEnabled={notificationPreferences.Dhuhr}
                                onToggleNotification={(v) => handleToggleNotification('Dhuhr', v)}
                            />
                            <PrayerRow
                                name="Asr"
                                time={prayerTimes.asr}
                                isNext={nextPrayer === Prayer.Asr}
                                notificationEnabled={notificationPreferences.Asr}
                                onToggleNotification={(v) => handleToggleNotification('Asr', v)}
                            />
                            <PrayerRow
                                name="Sunset"
                                time={prayerTimes.sunset}
                                isNext={false}
                                showToggle={false}
                            />
                            <PrayerRow
                                name="Maghrib"
                                time={prayerTimes.maghrib}
                                isNext={nextPrayer === Prayer.Maghrib}
                                notificationEnabled={notificationPreferences.Maghrib}
                                onToggleNotification={(v) => handleToggleNotification('Maghrib', v)}
                            />
                            <PrayerRow
                                name="Isha"
                                time={prayerTimes.isha}
                                isNext={nextPrayer === Prayer.Isha}
                                notificationEnabled={notificationPreferences.Isha}
                                onToggleNotification={(v) => handleToggleNotification('Isha', v)}
                            />
                        </View>
                    )}
                </ScrollView>
            </SafeAreaView>

            <SettingsModal
                visible={settingsVisible}
                onClose={() => setSettingsVisible(false)}
                currentMethod={settings.calculationMethod}
                onMethodChange={(m) => handleSettingsChange(m, settings.madhab)}
                currentMadhab={settings.madhab}
                onMadhabChange={(m) => handleSettingsChange(settings.calculationMethod, m)}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    mainContainer: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.background,
    },
    loadingText: {
        marginTop: 10,
        color: COLORS.text,
        fontFamily: FONTS.medium,
    },
    headerBackground: {
        backgroundColor: COLORS.primary,
        paddingBottom: 40,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        ...SHADOWS.medium,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        paddingHorizontal: 24,
        paddingTop: 20,
        paddingBottom: 10,
    },
    date: {
        fontSize: 28,
        fontFamily: FONTS.bold,
        color: COLORS.surface,
        marginBottom: 4,
    },
    year: {
        fontSize: 18,
        fontFamily: FONTS.medium,
        color: 'rgba(255,255,255,0.8)',
        marginBottom: 8,
    },
    locationContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.15)',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 20,
        alignSelf: 'flex-start',
    },
    location: {
        fontSize: 14,
        fontFamily: FONTS.medium,
        color: COLORS.surface,
        marginLeft: 6,
    },
    settingsButton: {
        padding: 10,
        backgroundColor: 'rgba(255,255,255,0.15)',
        borderRadius: 12,
    },
    contentContainer: {
        flex: 1,
        marginTop: -30, // Overlap with header
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    cardsContainer: {
        // Container for cards
    },
});
