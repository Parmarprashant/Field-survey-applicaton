import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

type HeaderProps = {
    title: string;
    subtitle: string;
};

export function Header({ title, subtitle }: HeaderProps) {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        color: '#0f172a',
    },
    subtitle: {
        marginTop: 6,
        color: '#64748b',
        fontSize: 15,
        lineHeight: 22,
    },
});
