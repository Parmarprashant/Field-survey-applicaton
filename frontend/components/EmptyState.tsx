import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

type EmptyStateProps = {
    title: string;
    subtitle: string;
};

export function EmptyState({ title, subtitle }: EmptyStateProps) {
    return (
        <View style={styles.container}>
            <View style={styles.iconBox}>
                <Text style={styles.icon}>🗂️</Text>
            </View>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: 32,
    },
    iconBox: {
        marginBottom: 16,
        width: 80,
        height: 80,
        borderRadius: 24,
        backgroundColor: '#e2e8f0',
        alignItems: 'center',
        justifyContent: 'center',
    },
    icon: {
        fontSize: 32,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: '#0f172a',
        marginBottom: 8,
    },
    subtitle: {
        color: '#64748b',
        textAlign: 'center',
        lineHeight: 22,
    },
});
