import React from 'react';
import { View, Text, StyleSheet, Switch } from 'react-native';
import { COLORS, FONTS, SHADOWS } from '../constants/Theme';
import { format } from 'date-fns';

interface PrayerRowProps {
    name: string;
    time: Date;
    isNext: boolean;
    notificationEnabled?: boolean;
    onToggleNotification?: (enabled: boolean) => void;
    showToggle?: boolean;
}

export const PrayerRow: React.FC<PrayerRowProps> = ({
    name,
    time,
    isNext,
    notificationEnabled,
    onToggleNotification,
    showToggle = true,
}) => {
    return (
        <View style={[styles.container, isNext && styles.activeContainer]}>
            <View style={styles.info}>
                <Text style={[styles.name, isNext && styles.activeText]}>{name}</Text>
                <Text style={[styles.time, isNext && styles.activeText]}>
                    {format(time, 'hh:mm a')}
                </Text>
            </View>

            {showToggle && onToggleNotification && (
                <Switch
                    trackColor={{ false: "#767577", true: COLORS.secondary }}
                    thumbColor={notificationEnabled ? "#f4f3f4" : "#f4f3f4"}
                    ios_backgroundColor="#3e3e3e"
                    onValueChange={onToggleNotification}
                    value={notificationEnabled}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 20,
        backgroundColor: COLORS.surface,
        borderRadius: 12,
        marginBottom: 12,
        ...SHADOWS.small,
    },
    activeContainer: {
        backgroundColor: COLORS.primary,
        transform: [{ scale: 1.02 }],
        ...SHADOWS.medium,
    },
    info: {
        flexDirection: 'column',
    },
    name: {
        fontSize: 16,
        fontFamily: FONTS.medium,
        color: COLORS.text,
        marginBottom: 4,
    },
    time: {
        fontSize: 24,
        fontFamily: FONTS.bold,
        color: COLORS.text,
    },
    activeText: {
        color: COLORS.surface,
    },
});
