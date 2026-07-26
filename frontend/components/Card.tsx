import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';

type CardProps = {
    title: string;
    children: React.ReactNode;
    style?: ViewStyle;
};

export function Card({ title, children, style }: CardProps) {
    return (
        <View style={[styles.card, style]}>
            <Text style={styles.heading}>{title}</Text>
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 18,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
    },
    heading: {
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 12,
        color: '#0f172a',
    },
});
