import React, { useEffect, useRef, useState } from 'react';
import {
    View,
    Text,
    Pressable,
    Image,
    StyleSheet,
    ActivityIndicator,
    Alert,
    Linking,
    StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions, type CameraType } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { updateDraft } from '@/utils/surveyDraft';

export default function CameraScreen() {
    const cameraRef = useRef<CameraView | null>(null);
    const [permission, requestPermission] = useCameraPermissions();
    const [type, setType] = useState<CameraType>('back');
    const [isCameraReady, setIsCameraReady] = useState(false);
    const [photoUri, setPhotoUri] = useState<string | null>(null);
    const [captureTime, setCaptureTime] = useState<string>('');
    const [loadingCamera, setLoadingCamera] = useState(true);

    useEffect(() => {
        if (permission?.granted) setLoadingCamera(false);
    }, [permission]);

    const askPermission = async () => {
        if (permission && !permission.canAskAgain) { Linking.openSettings(); return; }
        const result = await requestPermission();
        if (!result.granted && !result.canAskAgain) {
            Alert.alert('Camera access required', 'Open Settings to enable camera.', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Open Settings', onPress: () => Linking.openSettings() },
            ]);
        }
    };

    const handleUsePhoto = () => {
        if (!photoUri) return;
        updateDraft({ photoUri, photoTime: captureTime });
        router.back();
    };

    const handleCapture = async () => {
        if (!cameraRef.current || !isCameraReady) return;
        try {
            const photo = await cameraRef.current.takePictureAsync({ quality: 0.7, skipProcessing: true });
            setPhotoUri(photo.uri);
            setCaptureTime(new Date().toLocaleTimeString());
        } catch (error) {
            Alert.alert('Capture failed', 'Unable to take photo. Please try again.');
            console.warn('Camera capture error', error);
        }
    };

    const handleRetake = () => {
        setPhotoUri(null); setCaptureTime(''); setIsCameraReady(false);
    };

    const handleDelete = () => {
        Alert.alert('Delete photo', 'Remove this photo?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: handleRetake },
        ]);
    };

    const toggleCameraType = () => {
        setType((prev) => (prev === 'back' ? 'front' : 'back'));
        setIsCameraReady(false);
    };

    if (!permission) {
        return (
            <SafeAreaView style={styles.permissionContainer}>
                <ActivityIndicator size="large" color="#2563EB" />
                <Text style={styles.loadingText}>Checking permissions…</Text>
            </SafeAreaView>
        );
    }

    if (!permission.granted) {
        return (
            <SafeAreaView style={styles.permissionContainer}>
                <View style={styles.permissionIcon}>
                    <Ionicons name="camera" size={40} color="#2563EB" />
                </View>
                <Text style={styles.permissionTitle}>Camera Access Needed</Text>
                <Text style={styles.permissionMessage}>
                    Allow camera access to capture site photos for your survey reports.
                </Text>
                <Pressable style={styles.permissionButton} onPress={askPermission}>
                    <Ionicons name={permission.canAskAgain ? 'camera' : 'settings-sharp'} size={18} color="#fff" />
                    <Text style={styles.permissionButtonText}>
                        {permission.canAskAgain ? 'Allow Camera Access' : 'Open Settings'}
                    </Text>
                </Pressable>
                <Pressable style={styles.dismissButton} onPress={() => router.back()}>
                    <Text style={styles.dismissText}>Go Back</Text>
                </Pressable>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View style={styles.header}>
                <Pressable style={styles.closeBtn} onPress={() => router.back()} hitSlop={8}>
                    <Ionicons name="close" size={22} color="#0F172A" />
                </Pressable>
                <View>
                    <Text style={styles.headerTitle}>Field Camera</Text>
                    <Text style={styles.headerSub}>{photoUri ? 'Review your photo' : 'Capture a site photo'}</Text>
                </View>
                <View style={{ width: 40 }} />
            </View>

            {/* Camera / Preview */}
            {photoUri ? (
                <View style={styles.previewWrapper}>
                    <Image source={{ uri: photoUri }} style={styles.previewImage} resizeMode="cover" />
                    <View style={styles.previewBadge}>
                        <Ionicons name="time-outline" size={14} color="#fff" />
                        <Text style={styles.previewBadgeText}>Captured at {captureTime}</Text>
                    </View>
                </View>
            ) : (
                <View style={styles.cameraWrapper}>
                    {loadingCamera ? (
                        <View style={styles.cameraLoader}>
                            <ActivityIndicator size="large" color="#fff" />
                            <Text style={styles.cameraLoadingText}>Initialising camera…</Text>
                        </View>
                    ) : (
                        <CameraView
                            key={type}
                            ref={cameraRef}
                            style={styles.camera}
                            facing={type}
                            onCameraReady={() => setIsCameraReady(true)}
                        />
                    )}
                </View>
            )}

            {/* Controls */}
            {/* Floating Controls */}
            <View style={styles.floatingControls}>
                {photoUri ? (
                    <View style={styles.btnRow}>
                        <Pressable style={[styles.controlBtn, { backgroundColor: '#10B981', flex: 2 }]} onPress={handleUsePhoto}>
                            <Ionicons name="checkmark" size={24} color="#fff" />
                            <Text style={styles.controlBtnText}>Use Photo</Text>
                        </Pressable>
                        <Pressable style={[styles.controlBtn, { backgroundColor: 'rgba(0,0,0,0.6)', flex: 1 }]} onPress={handleRetake}>
                            <Ionicons name="refresh" size={24} color="#fff" />
                        </Pressable>
                    </View>
                ) : (
                    <View style={styles.btnRow}>
                        <Pressable style={[styles.captureRing, !isCameraReady && styles.btnDisabled]} onPress={handleCapture} disabled={!isCameraReady}>
                            <View style={styles.captureButtonInner} />
                        </Pressable>
                        <Pressable style={styles.switchBtn} onPress={toggleCameraType}>
                            <Ionicons name="camera-reverse" size={26} color="#fff" />
                        </Pressable>
                    </View>
                )}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0F172A' },
    permissionContainer: {
        flex: 1, backgroundColor: '#F4F7FB',
        alignItems: 'center', justifyContent: 'center', padding: 32,
    },
    loadingText: { marginTop: 12, color: '#64748B' },
    permissionIcon: {
        width: 88, height: 88, borderRadius: 28,
        backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', marginBottom: 24,
    },
    permissionTitle: { fontSize: 22, fontWeight: '800', color: '#0F172A', marginBottom: 12, textAlign: 'center' },
    permissionMessage: { color: '#64748B', textAlign: 'center', lineHeight: 22, marginBottom: 32 },
    permissionButton: {
        flexDirection: 'row', alignItems: 'center', gap: 8,
        backgroundColor: '#2563EB', paddingHorizontal: 28, paddingVertical: 16,
        borderRadius: 16, marginBottom: 12,
    },
    permissionButtonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
    dismissButton: { paddingVertical: 12 },
    dismissText: { color: '#64748B', fontWeight: '600' },
    header: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingHorizontal: 16, paddingVertical: 14,
        backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
        alignSelf: 'center', width: '100%', maxWidth: 800,
    },
    closeBtn: {
        width: 40, height: 40, borderRadius: 12,
        backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center',
    },
    headerTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A', textAlign: 'center' },
    headerSub: { fontSize: 13, color: '#64748B', textAlign: 'center', marginTop: 2 },
    cameraWrapper: { flex: 1, backgroundColor: '#000' },
    cameraLoader: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#111' },
    cameraLoadingText: { marginTop: 12, color: '#94A3B8' },
    camera: { flex: 1 },
    previewWrapper: { flex: 1, backgroundColor: '#000', position: 'relative' },
    previewImage: { flex: 1, width: '100%' },
    previewBadge: {
        position: 'absolute', bottom: 16, left: 16,
        flexDirection: 'row', alignItems: 'center', gap: 6,
        backgroundColor: 'rgba(0,0,0,0.55)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20,
    },
    previewBadgeText: { color: '#fff', fontSize: 13, fontWeight: '600' },
    previewBadgeText: { color: '#fff', fontSize: 13, fontWeight: '600' },
    floatingControls: {
        position: 'absolute', bottom: 40, left: 24, right: 24,
        alignItems: 'center', justifyContent: 'center',
        alignSelf: 'center', width: '100%', maxWidth: 600,
    },
    btnRow: { flexDirection: 'row', alignItems: 'center', gap: 20, width: '100%', justifyContent: 'center' },
    controlBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
        paddingVertical: 18, borderRadius: 30,
    },
    controlBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
    captureRing: {
        width: 76, height: 76, borderRadius: 38,
        borderWidth: 4, borderColor: '#fff',
        alignItems: 'center', justifyContent: 'center',
    },
    captureButtonInner: {
        width: 60, height: 60, borderRadius: 30,
        backgroundColor: '#fff',
    },
    switchBtn: {
        position: 'absolute', right: 0,
        width: 52, height: 52, borderRadius: 26,
        backgroundColor: 'rgba(0,0,0,0.5)',
        alignItems: 'center', justifyContent: 'center',
    },
    btnDisabled: { opacity: 0.5 },
});
