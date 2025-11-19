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
                    trackColor={{ false: "#E2E8F0", true: COLORS.secondary }}
                    thumbColor={notificationEnabled ? COLORS.surface : "#A0AEC0"}
                    ios_backgroundColor="#E2E8F0"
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
        paddingVertical: 18,
        paddingHorizontal: 24,
        backgroundColor: COLORS.surface,
        borderRadius: 16,
        marginBottom: 14,
        ...SHADOWS.small,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.03)',
    },
    activeContainer: {
        backgroundColor: COLORS.primary,
        transform: [{ scale: 1.02 }],
        ...SHADOWS.medium,
        borderColor: COLORS.primary,
    },
    info: {
        flexDirection: 'column',
    },
    name: {
        fontSize: 15,
        fontFamily: FONTS.medium,
        color: COLORS.textLight,
        marginBottom: 2,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    time: {
        fontSize: 26,
        fontFamily: FONTS.bold,
        color: COLORS.text,
    },
    activeText: {
        color: COLORS.surface,
    },
});
