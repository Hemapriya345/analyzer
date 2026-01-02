import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function CashWalletScreen({ onBack }) {
  const [cashList, setCashList] = useState([]);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [spendAmount, setSpendAmount] = useState('');
  const [spendCategory, setSpendCategory] = useState('');

  // Calculate balance: sum of all amounts (withdraws positive, spends negative)
  const balance = cashList.reduce((sum, item) => sum + item.amount, 0);

  useEffect(() => {
    loadCash();
  }, []);

  const loadCash = async () => {
    try {
      const raw = await AsyncStorage.getItem('expo_cash');
      const arr = raw ? JSON.parse(raw) : [];
      setCashList(arr);
    } catch (error) {
      Alert.alert('Error', 'Failed to load cash data');
    }
  };

  const addWithdraw = async () => {
    const amt = parseFloat(withdrawAmount);
    if (isNaN(amt) || amt <= 0) {
      return Alert.alert('Invalid Amount', 'Please enter a valid positive amount');
    }
    const item = {
      id: Date.now().toString(),
      type: 'withdraw',
      amount: amt,
      date: new Date().toISOString()
    };
    const next = [item, ...cashList];
    try {
      await AsyncStorage.setItem('expo_cash', JSON.stringify(next));
      setWithdrawAmount('');
      setCashList(next);
    } catch (error) {
      Alert.alert('Error', 'Failed to save withdrawal');
    }
  };

  const addSpend = async () => {
    const amt = parseFloat(spendAmount);
    if (isNaN(amt) || amt <= 0) {
      return Alert.alert('Invalid Amount', 'Please enter a valid positive amount');
    }
    if (!spendCategory.trim()) {
      return Alert.alert('Missing Category', 'Please enter a category for the spend');
    }
    const item = {
      id: Date.now().toString(),
      type: 'spend',
      amount: -Math.abs(amt), // Store spends as negative
      category: spendCategory.trim(),
      date: new Date().toISOString()
    };
    const next = [item, ...cashList];
    try {
      await AsyncStorage.setItem('expo_cash', JSON.stringify(next));
      setSpendAmount('');
      setSpendCategory('');
      setCashList(next);
    } catch (error) {
      Alert.alert('Error', 'Failed to save spend');
    }
  };

  const resetBalance = () => {
    Alert.alert(
      'Reset Balance',
      'Are you sure you want to reset the balance to 0? This will clear all cash activity.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.setItem('expo_cash', JSON.stringify([]));
              setCashList([]);
            } catch (error) {
              Alert.alert('Error', 'Failed to reset balance');
            }
          }
        }
      ]
    );
  };

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Text style={styles.back}>◀ Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Cash Wallet</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.balanceSection}>
        <Text style={styles.balanceLabel}>Current Balance</Text>
        <Text style={styles.balanceAmount}>Rs {balance.toFixed(2)}</Text>
        <TouchableOpacity style={styles.resetBtn} onPress={resetBalance}>
          <Text style={styles.resetBtnText}>Reset to Zero</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Withdraw from Bank</Text>
        <View style={styles.row}>
          <TextInput
            keyboardType="numeric"
            value={withdrawAmount}
            onChangeText={setWithdrawAmount}
            placeholder="Amount"
            style={styles.input}
          />
          <TouchableOpacity style={styles.btn} onPress={addWithdraw}>
            <Text style={styles.btnText}>Add</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Spend from Cash</Text>
        <TextInput
          value={spendCategory}
          onChangeText={setSpendCategory}
          placeholder="Category"
          style={[styles.input, { marginBottom: 8 }]}
        />
        <View style={styles.row}>
          <TextInput
            keyboardType="numeric"
            value={spendAmount}
            onChangeText={setSpendAmount}
            placeholder="Amount"
            style={styles.input}
          />
          <TouchableOpacity style={styles.btn} onPress={addSpend}>
            <Text style={styles.btnText}>Record</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: '800', padding: 12 }}>Recent Cash Activity</Text>
        <FlatList
          data={cashList}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.activityRow}>
              <Text style={{ flex: 1 }}>
                {item.type === 'withdraw' ? 'Withdraw' : item.category}
              </Text>
              <Text style={{ fontWeight: '700' }}>
                {item.amount > 0 ? `+Rs ${item.amount.toFixed(2)}` : `Rs ${item.amount.toFixed(2)}`}
              </Text>
            </View>
          )}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#e8f7ef' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    paddingTop: 40
  },
  back: { color: '#234d2f', fontWeight: '700' },
  title: { fontSize: 20, fontWeight: '800', color: '#234d2f' },
  balanceSection: { padding: 12, alignItems: 'center' },
  balanceLabel: { fontWeight: '700', marginBottom: 4 },
  balanceAmount: { fontSize: 24, fontWeight: '800', color: '#234d2f', marginBottom: 8 },
  resetBtn: { backgroundColor: '#ff6b6b', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  resetBtnText: { color: '#fff', fontWeight: '700' },
  section: { padding: 12 },
  label: { fontWeight: '700', marginBottom: 8 },
  row: { flexDirection: 'row', gap: 8 },
  input: {
    flex: 1,
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 12,
    fontSize: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#eee',
    minHeight: 48
  },
  btn: {
    backgroundColor: '#14c8a0',
    paddingHorizontal: 12,
    justifyContent: 'center',
    borderRadius: 8
  },
  btnText: { color: '#fff', fontWeight: '700' },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderColor: '#f0f6f1'
  }
});
