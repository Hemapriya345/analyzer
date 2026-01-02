import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';

export default function SignupScreen({ onSignup, onSwitchToLogin }) {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    setError('');
    if (!email || !username || !password) {
      setError('Fill all fields');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }

    const users = global.__ANALYZER_USERS__ || [];
    if (users.find(u => u.username === username)) {
      setError('Username already exists');
      return;
    }

    const newUser = { email, username, password };
    users.push(newUser);
    global.__ANALYZER_USERS__ = users; // store in-memory for the session
    onSignup({ username, email });
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Create account</Text>
        <TextInput placeholder="Email" value={email} onChangeText={setEmail} style={styles.input} keyboardType="email-address" />
        <TextInput placeholder="Username" value={username} onChangeText={setUsername} style={styles.input} />
        <TextInput placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} style={styles.input} />
        <TextInput placeholder="Confirm password" secureTextEntry value={confirm} onChangeText={setConfirm} style={styles.input} />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TouchableOpacity style={styles.btn} onPress={handleSubmit}>
          <Text style={styles.btnText}>Sign up</Text>
        </TouchableOpacity>

        <View style={styles.switchRow}>
          <Text style={styles.muted}>Already have an account?</Text>
          <Text style={styles.link} onPress={onSwitchToLogin}> Login</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: 'transparent',
  },
  title: { fontSize: 20, fontWeight: '600', color: '#234d2f', marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#dcefe0', padding: 10, borderRadius: 8, marginTop: 8 },
  btn: { backgroundColor: '#7fcf8f', padding: 12, borderRadius: 8, marginTop: 12, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '600' },
  switchRow: { flexDirection: 'row', marginTop: 14, alignItems: 'center' },
  muted: { color: '#6b6b6b' },
  link: { color: '#7fcf8f', marginLeft: 6 },
  error: { color: '#b00020', marginTop: 8 },
});
