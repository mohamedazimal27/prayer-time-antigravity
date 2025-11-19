import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { COLORS, FONTS, SHADOWS } from '../constants/Theme';
import { METHOD_KEYS } from '../services/PrayerTimeService';
import { Ionicons } from '@expo/vector-icons';

interface SettingsModalProps {
    visible: boolean;
    onClose: () => void;
    currentMethod: string | null;
    onMethodChange: (method: string) => void;
    currentMadhab: 'hanafi' | 'shafi';
    onMadhabChange: (madhab: 'hanafi' | 'shafi') => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
    visible,
    onClose,
    currentMethod,
    onMethodChange,
    currentMadhab,
    onMadhabChange,
}) => {
    const methods = Object.entries(METHOD_KEYS).map(([key, value]) => ({
        label: key.replace(/_/g, ' '), // Simple formatting
        value: value,
    }));

    return (
        <Modal
            animationType="slide"
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
        >
            <View style={styles.centeredView}>
                <View style={styles.modalView}>
                    <View style={styles.header}>
                        <Text style={styles.modalTitle}>Settings</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name="close" size={24} color={COLORS.text} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.scrollView}>
                        <Text style={styles.sectionTitle}>Madhab</Text>
                        <View style={styles.optionsContainer}>
                            <TouchableOpacity
                                style={[styles.option, currentMadhab === 'shafi' && styles.selectedOption]}
                                onPress={() => onMadhabChange('shafi')}
                            >
                                <Text style={[styles.optionText, currentMadhab === 'shafi' && styles.selectedOptionText]}>Shafi / Maliki / Hanbali</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.option, currentMadhab === 'hanafi' && styles.selectedOption]}
                                onPress={() => onMadhabChange('hanafi')}
                            >
                                <Text style={[styles.optionText, currentMadhab === 'hanafi' && styles.selectedOptionText]}>Hanafi</Text>
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.sectionTitle}>Calculation Method</Text>
                        <View style={styles.optionsContainer}>
                            {methods.map((method) => (
                                <TouchableOpacity
                                    key={method.value}
                                    style={[styles.option, currentMethod === method.value && styles.selectedOption]}
                                    onPress={() => onMethodChange(method.value)}
                                >
                                    <Text style={[styles.optionText, currentMethod === method.value && styles.selectedOptionText]}>
                                        {method.value}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    centeredView: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalView: {
        backgroundColor: COLORS.background,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        height: '80%',
        ...SHADOWS.medium,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 20,
        fontFamily: FONTS.bold,
        color: COLORS.text,
    },
    scrollView: {
        flex: 1,
    },
    sectionTitle: {
        fontSize: 16,
        fontFamily: FONTS.bold,
        color: COLORS.textLight,
        marginBottom: 10,
        marginTop: 10,
    },
    optionsContainer: {
        backgroundColor: COLORS.surface,
        borderRadius: 12,
        overflow: 'hidden',
    },
    option: {
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    selectedOption: {
        backgroundColor: COLORS.primary,
    },
    optionText: {
        fontSize: 16,
        color: COLORS.text,
        fontFamily: FONTS.medium,
    },
    selectedOptionText: {
        color: COLORS.surface,
        fontFamily: FONTS.bold,
    },
});
