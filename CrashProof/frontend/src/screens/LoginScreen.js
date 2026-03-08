import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { loginUser } from '../services/api';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export default function LoginScreen({ navigation, setUserId }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!email || !password) {
            if (Platform.OS === 'web') {
                window.alert('Error: Please fill in all fields');
            } else {
                Alert.alert('Error', 'Please fill in all fields');
            }
            return;
        }

        setLoading(true);
        try {
            const data = await loginUser(email, password);
            if (data.user_id) {
                setUserId(data.user_id); // Pass state up to App.js to switch navigators
            } else {
                if (Platform.OS === 'web') {
                    window.alert('Error: Invalid credentials');
                } else {
                    Alert.alert('Error', 'Invalid credentials');
                }
            }
        } catch (error) {
            const errorMsg = error.response?.data?.error || 'Could not connect to server.';
            if (Platform.OS === 'web') {
                window.alert(`Login Failed: ${errorMsg}`);
            } else {
                Alert.alert('Login Failed', errorMsg);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <LinearGradient colors={['#0f172a', '#1e293b']} style={styles.container}>
            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
                <View style={styles.content}>
                    <View style={styles.headerContainer}>
                        <Ionicons name="shield-checkmark" size={60} color="#3b82f6" style={{ marginBottom: 15 }} />
                        <Text style={styles.logo}>Acci<Text style={{ color: '#3b82f6' }}>Proof</Text></Text>
                        <Text style={styles.subtitle}>Welcome back. Sign in to your secure account.</Text>
                    </View>

                    <View style={styles.form}>
                        <Text style={styles.label}>Email Address</Text>
                        <View style={styles.inputContainer}>
                            <Ionicons name="mail-outline" size={20} color="#64748b" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="john@example.com"
                                placeholderTextColor="#64748b"
                                value={email}
                                onChangeText={setEmail}
                                autoCapitalize="none"
                                keyboardType="email-address"
                            />
                        </View>

                        <Text style={styles.label}>Password</Text>
                        <View style={styles.inputContainer}>
                            <Ionicons name="lock-closed-outline" size={20} color="#64748b" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="••••••••"
                                placeholderTextColor="#64748b"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry
                            />
                        </View>

                        <TouchableOpacity activeOpacity={0.8} onPress={handleLogin} disabled={loading} style={{ marginTop: 10 }}>
                            <LinearGradient colors={['#3b82f6', '#2563eb']} style={styles.mainBtn}>
                                {loading ? (
                                    <ActivityIndicator color="white" />
                                ) : (
                                    <>
                                        <Text style={styles.mainBtnText}>SIGN IN</Text>
                                        <Ionicons name="arrow-forward" size={20} color="white" style={{ marginLeft: 8 }} />
                                    </>
                                )}
                            </LinearGradient>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.linkBtn} onPress={() => navigation.navigate('Register')}>
                            <Text style={styles.linkText}>Don't have an account? <Text style={styles.linkHighlight}>Register</Text></Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    content: { flex: 1, padding: 30, justifyContent: 'center' },
    headerContainer: { marginBottom: 40, alignItems: 'center' },
    logo: { fontSize: 36, fontWeight: '900', color: '#ffffff', marginBottom: 10, letterSpacing: -1 },
    subtitle: { fontSize: 15, color: '#94a3b8', textAlign: 'center' },
    form: {
        backgroundColor: 'rgba(255,255,255,0.03)',
        padding: 25,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)'
    },
    label: { fontSize: 13, fontWeight: '700', color: '#94a3b8', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 },

    inputContainer: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.2)',
        borderRadius: 12, marginBottom: 20,
        paddingHorizontal: 15,
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)',
    },
    inputIcon: { marginRight: 10 },
    input: { flex: 1, color: '#ffffff', height: 55, fontSize: 16 },

    mainBtn: { flexDirection: 'row', padding: 18, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
    mainBtnText: { color: 'white', fontSize: 16, fontWeight: 'bold', letterSpacing: 1 },

    linkBtn: { marginTop: 25, alignItems: 'center' },
    linkText: { color: '#94a3b8', fontSize: 14 },
    linkHighlight: { color: '#3b82f6', fontWeight: 'bold' }
});
