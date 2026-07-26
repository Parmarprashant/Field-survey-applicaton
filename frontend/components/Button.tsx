import React from 'react';
import { Pressable, Text, StyleSheet, ViewStyle } from 'react-native';

type ButtonProps = {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'ghost';
    style?: ViewStyle;
    icon?: React.ReactNode;
};

export function Button({ title, onPress, variant = 'primary', style, icon }: ButtonProps) {
    return (
        <Pressable style={[styles.button, styles[variant], style]} onPress={onPress}>
            {icon}
            <Text style={[styles.text, variant === 'secondary' ? styles.textSecondary : styles.textPrimary]}>{title}</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 14,
        minHeight: 52,
    },
    primary: {
        backgroundColor: '#2563EB',
    },
    secondary: {
        backgroundColor: '#E0E7FF',
    },
    ghost: {
        backgroundColor: 'transparent',
    },
    text: {
        fontWeight: '700',
        fontSize: 16,
    },
    textPrimary: {
        color: '#fff',
    },
    textSecondary: {
        color: '#2563EB',
    },
});
