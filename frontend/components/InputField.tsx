import React from 'react';
import { View, Text, TextInput, StyleSheet, ViewStyle } from 'react-native';

type InputFieldProps = {
    label: string;
    value: string;
    placeholder?: string;
    onChangeText: (text: string) => void;
    multiline?: boolean;
    errorText?: string;
    keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
    style?: ViewStyle;
};

export function InputField({
    label,
    value,
    placeholder,
    onChangeText,
    multiline = false,
    errorText,
    keyboardType = 'default',
    style,
}: InputFieldProps) {
    return (
        <View style={style}>
            <Text style={styles.label}>{label}</Text>
            <TextInput
                style={[styles.input, multiline && styles.multiline]}
                placeholder={placeholder}
                placeholderTextColor="#94a3b8"
                value={value}
                onChangeText={onChangeText}
                multiline={multiline}
                keyboardType={keyboardType}
            />
            {errorText ? <Text style={styles.error}>{errorText}</Text> : null}
        </View>
    );
}

const styles = StyleSheet.create({
    label: {
        marginBottom: 8,
        fontSize: 15,
        fontWeight: '600',
        color: '#334155',
    },
    input: {
        backgroundColor: '#fff',
        borderRadius: 14,
        borderColor: '#cbd5e1',
        borderWidth: 1,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
        color: '#0f172a',
    },
    multiline: {
        minHeight: 110,
        textAlignVertical: 'top',
    },
    error: {
        marginTop: 6,
        color: '#dc2626',
        fontSize: 13,
    },
});
