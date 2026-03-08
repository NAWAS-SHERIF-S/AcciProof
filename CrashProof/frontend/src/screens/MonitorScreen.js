import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, SafeAreaView } from 'react-native';
import { Accelerometer, Gyroscope } from 'expo-sensors';
import * as Location from 'expo-location';
import { Camera, CameraView, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import { Platform, Animated, Easing } from 'react-native';
import { predictAccident, reportIncident } from '../services/api';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const isWeb = Platform.OS === 'web';

export default function MonitorScreen({ userId, onLogout }) {
    const [monitoring, setMonitoring] = useState(false);
    const [status, setStatus] = useState("Normal");

    // Sensors
    const [accelData, setAccelData] = useState({ x: 0, y: 0, z: 0 });
    const [gyroData, setGyroData] = useState({ x: 0, y: 0, z: 0 });
    const [location, setLocation] = useState(null);

    // Permissions
    const [cameraPermission, requestCameraPermission] = useCameraPermissions();
    const [micPermission, requestMicPermission] = useMicrophonePermissions();
    const [locationPerm, setLocationPerm] = useState(null);

    // Camera & Recording
    const cameraRef = useRef(null);
    const [isRecording, setIsRecording] = useState(false);
    const [evidenceUri, setEvidenceUri] = useState(null);

    // Pulse Animation Base
    const pulseAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        if (monitoring) {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, { toValue: 1.1, duration: 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
                    Animated.timing(pulseAnim, { toValue: 1, duration: 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true })
                ])
            ).start();
        } else {
            pulseAnim.setValue(1);
        }
    }, [monitoring]);

    useEffect(() => {
        (async () => {
            if (isWeb) return; // Prevent Location crashing on Web
            const { status: locStatus } = await Location.requestForegroundPermissionsAsync();
            setLocationPerm(locStatus === 'granted');
            if (locStatus === 'granted') {
                const loc = await Location.getCurrentPositionAsync({});
                setLocation(loc.coords);
            }
        })();
    }, []);

    useEffect(() => {
        let accelSub, gyroSub;
        if (monitoring && !isWeb) { // Prevent Sensor crashing on Web
            accelSub = Accelerometer.addListener(setAccelData);
            Accelerometer.setUpdateInterval(500); // 500ms for battery saving in prototype

            gyroSub = Gyroscope.addListener(setGyroData);
            Gyroscope.setUpdateInterval(500);

            // Start background prediction loop
            const interval = setInterval(analyzeSensors, 2000);
            return () => {
                accelSub && accelSub.remove();
                gyroSub && gyroSub.remove();
                clearInterval(interval);
            };
        } else if (monitoring && isWeb) {
            const interval = setInterval(analyzeSensors, 2000);
            return () => clearInterval(interval);
        } else {
            if (!isWeb) {
                Accelerometer.removeAllListeners();
                Gyroscope.removeAllListeners();
            }
        }
    }, [monitoring, accelData, gyroData]);

    const analyzeSensors = async () => {
        // Feature extraction: [acc_x, acc_y, acc_z, gyro_rot, sound_intensity, impact_duration]
        // Mocking sound and duration for the hackathon prototype since expo-av audio levels are complex to setup
        const features = [
            accelData.x * 10, accelData.y * 10, accelData.z * 10, // Exaggerating for ML model
            Math.abs(gyroData.x) + Math.abs(gyroData.y) + Math.abs(gyroData.z),
            50, // mock sound
            0   // mock duration
        ];

        try {
            const result = await predictAccident(features);
            if (result.severity_level > 0) {
                handleAccident(result.severity_level);
            }
        } catch (e) {
            console.log("Prediction error:", e.message);
        }
    };

    const startRecording = async () => {
        if (cameraRef.current && !isRecording && cameraPermission?.granted && micPermission?.granted) {
            try {
                setIsRecording(true);
                const video = await cameraRef.current.recordAsync({ maxDuration: 25 }); // Record 25s clip
                setEvidenceUri(video.uri);
                return video.uri;
            } catch (e) {
                console.error("Recording error:", e);
                setIsRecording(false);
            }
        }
        return null;
    };

    const handleAccident = async (severity) => {
        setStatus(severity === 2 ? "SEVERE ACCIDENT" : "MINOR ACCIDENT");
        setMonitoring(false); // Stop normal monitoring to handle emergency

        Alert.alert(
            "Accident Detected!",
            "CrashProof has detected a potential accident. Recording evidence...",
            [{ text: "Cancel Alert", onPress: () => setStatus("Normal") }]
        );

        // 1. Record evidence
        const videoUri = await startRecording();

        // 2. Upload and report
        try {
            await reportIncident(
                userId,
                severity,
                location?.latitude,
                location?.longitude,
                videoUri
            );
            Alert.alert("Emergency Alert Sent", "Evidence has been securely uploaded and contacts notified.");
        } catch (e) {
            Alert.alert("Upload Failed", "Could not send evidence to server.");
        } finally {
            setIsRecording(false);
            setStatus("Normal");
        }
    };

    const simulateAccident = () => {
        // Force a prediction of severe accident by passing high values
        const highFeatures = [30, 30, 30, 500, 100, 2];
        predictAccident(highFeatures).then(result => {
            if (result.severity_level > 0) {
                handleAccident(result.severity_level);
            }
        });
    };

    if (!isWeb && (!cameraPermission?.granted || !micPermission?.granted)) {
        return (
            <View style={styles.center}>
                <Text>We need camera and mic permissions for recording evidence.</Text>
                <TouchableOpacity style={styles.btn} onPress={() => { requestCameraPermission(); requestMicPermission(); }}>
                    <Text style={styles.btnText}>Grant Permissions</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <LinearGradient colors={['#0f172a', '#1e293b']} style={styles.container}>
            <SafeAreaView style={{ flex: 1 }}>
                {/* Hidden camera view for recording evidence */}
                {!isWeb && (
                    <View style={styles.cameraContainer}>
                        <CameraView ref={cameraRef} style={styles.camera} mode="video" facing="back" />
                    </View>
                )}

                <View style={styles.header}>
                    <Text style={styles.title}>Acci<Text style={{ color: '#3b82f6' }}>Proof</Text></Text>
                    <TouchableOpacity onPress={onLogout} style={styles.logoutBtn}>
                        <Ionicons name="log-out-outline" size={24} color="#94a3b8" />
                    </TouchableOpacity>
                </View>

                <View style={styles.statusBox(status)}>
                    <Text style={styles.statusTitle}>SYSTEM STATUS</Text>
                    <Text style={styles.statusText}>{status}</Text>
                    {status !== "Normal" && (
                        <Text style={{ color: '#ef4444', marginTop: 10, fontWeight: 'bold' }}>
                            <Ionicons name="warning-outline" size={16} /> Alert triggered!
                        </Text>
                    )}
                </View>

                <View style={styles.sensorGrid}>
                    <View style={styles.sensorCard}>
                        <Ionicons name="speedometer-outline" size={24} color="#3b82f6" />
                        <Text style={styles.label}>Motion State</Text>
                        <Text style={styles.sensorValue}>
                            {Math.abs(accelData.x) > 1 || Math.abs(accelData.y) > 1 ? "Active" : "Stable"}
                        </Text>
                    </View>
                    <View style={styles.sensorCard}>
                        <Ionicons name="location-outline" size={24} color="#10b981" />
                        <Text style={styles.label}>Location lock</Text>
                        <Text style={[styles.sensorValue, { fontSize: 12 }]}>
                            {location ? `${location.latitude.toFixed(3)}, ${location.longitude.toFixed(3)}` : "Locating..."}
                        </Text>
                    </View>
                </View>

                {isRecording && (
                    <View style={styles.recordingIndicator}>
                        <View style={styles.redDot} />
                        <Text style={{ color: '#ef4444', fontWeight: 'bold', marginLeft: 8 }}>EVIDENCE RECORDING...</Text>
                    </View>
                )}

                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <TouchableOpacity onPress={() => setMonitoring(!monitoring)} activeOpacity={0.8}>
                        <Animated.View style={[styles.mainBtnContainer, { transform: [{ scale: pulseAnim }] }]}>
                            <LinearGradient
                                colors={monitoring ? ['#ef4444', '#b91c1c'] : ['#3b82f6', '#2563eb']}
                                style={styles.mainBtn}
                                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                            >
                                <Ionicons name={monitoring ? "stop-circle-outline" : "shield-checkmark-outline"} size={40} color="white" />
                                <Text style={styles.mainBtnText}>{monitoring ? "STOP SYSTEM" : "ACTIVATE SHIELD"}</Text>
                            </LinearGradient>
                        </Animated.View>
                    </TouchableOpacity>
                </View>

                <TouchableOpacity style={styles.simBtn} onPress={simulateAccident}>
                    <Ionicons name="flash-outline" size={20} color="#0f172a" style={{ marginRight: 8 }} />
                    <Text style={styles.simBtnText}>TEST ACCIDENT DETECTION</Text>
                </TouchableOpacity>

            </SafeAreaView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: '#0f172a' },
    cameraContainer: { height: 1, width: 1, overflow: 'hidden' },
    camera: { flex: 1 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, marginBottom: 30, paddingHorizontal: 10 },
    title: { fontSize: 32, fontWeight: '900', color: '#ffffff', letterSpacing: -0.5 },
    logoutBtn: { padding: 8, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 50 },

    statusBox: (status) => ({
        padding: 30,
        borderRadius: 24,
        backgroundColor: status === "Normal" ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.15)',
        borderWidth: 1,
        borderColor: status === "Normal" ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.5)',
        marginBottom: 20,
        alignItems: 'center',
    }),
    statusTitle: { fontSize: 12, fontWeight: '800', color: '#94a3b8', marginBottom: 8, letterSpacing: 2 },
    statusText: { fontSize: 28, fontWeight: '900', color: status === "Normal" ? '#34d399' : '#f87171' },

    sensorGrid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 },
    sensorCard: {
        flex: 1,
        backgroundColor: 'rgba(255,255,255,0.03)',
        padding: 20,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
        marginHorizontal: 5,
        alignItems: 'center'
    },
    label: { fontSize: 12, fontWeight: '700', marginTop: 10, color: '#94a3b8', textTransform: 'uppercase' },
    sensorValue: { fontSize: 16, fontWeight: 'bold', color: '#e2e8f0', marginTop: 5 },

    mainBtnContainer: {
        shadowColor: '#3b82f6', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 15
    },
    mainBtn: {
        width: 220, height: 220, borderRadius: 110,
        justifyContent: 'center', alignItems: 'center',
        borderWidth: 4, borderColor: 'rgba(255,255,255,0.1)'
    },
    mainBtnText: { color: 'white', fontSize: 18, fontWeight: '900', marginTop: 10, letterSpacing: 1 },

    simBtn: {
        flexDirection: 'row', backgroundColor: '#fcd34d',
        padding: 18, borderRadius: 16, alignItems: 'center', justifyContent: 'center',
        marginTop: 20, marginBottom: 10
    },
    simBtnText: { color: '#0f172a', fontSize: 15, fontWeight: 'bold', letterSpacing: 1 },

    btn: { backgroundColor: '#3b82f6', padding: 15, borderRadius: 12, marginTop: 15 },
    btnText: { color: 'white', fontWeight: 'bold' },

    recordingIndicator: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        backgroundColor: 'rgba(239, 68, 68, 0.1)', paddingVertical: 10, borderRadius: 50,
        borderWidth: 1, borderColor: 'rgba(239, 68, 68, 0.3)', marginBottom: 20
    },
    redDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#ef4444' }
});
