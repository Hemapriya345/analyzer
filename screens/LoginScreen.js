import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';

export default function LoginScreen({ onLogin, onSwitchToSignup }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    setError('');
    // simple in-memory check: read users from global (not persistent)
    const users = global.__ANALYZER_USERS__ || [];
    const found = users.find(u => u.username === username && u.password === password);
    if (found) {
      onLogin({ username: found.username, email: found.email || '' });
    } else {
      setError('Invalid username or password');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Sign in</Text>
        <TextInput placeholder="Username" value={username} onChangeText={setUsername} style={styles.input} />
        <TextInput placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} style={styles.input} />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <TouchableOpacity style={styles.btn} onPress={handleSubmit}>
          <Text style={styles.btnText}>Login</Text>
        </TouchableOpacity>

        <View style={styles.switchRow}>
          <Text style={styles.muted}>Don't have an account?</Text>
          <Text style={styles.link} onPress={onSwitchToSignup}> Sign up</Text>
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
