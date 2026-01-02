import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, FlatList } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const MENU = [
  { key: 'address', label: 'Address Expenses' },
  { key: 'planner', label: 'Planner' },
  { key: 'analytics', label: 'Analytics' },
  { key: 'achievement', label: 'Achievement' },
  { key: 'settings', label: 'Settings' },
  { key: 'ai', label: 'AI Mentor' },
];

export default function HomeScreen({ user, onNavigate, onSignOut }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [expenses, setExpenses] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState('daily');
  const [monthlyBudget, setMonthlyBudget] = useState(0);
  const [weeklyBudget, setWeeklyBudget] = useState(0);

  const totalBudget = 10000;
  const [balance, setBalance] = useState(3000);
  const [totalExpense, setTotalExpense] = useState(-8000);
  const percentRemaining = Math.max(0, Math.min(100, Math.round((balance / totalBudget) * 100)));

  useEffect(()=>{ loadExpenses(); },[]);

  const todayStr = new Date().toLocaleDateString();

  async function loadExpenses(){
    try{
      const raw = await AsyncStorage.getItem('expo_expenses');
      const arr = raw ? JSON.parse(raw) : [];
      const rawCash = await AsyncStorage.getItem('expo_cash');
      const cashArr = rawCash ? JSON.parse(rawCash) : [];
      const merged = arr.concat(cashArr.map(c=> ({ ...c })));
      setExpenses(merged);
      // load planner budgets
      try{
        const rawPlanner = await AsyncStorage.getItem('planner_data');
        const planner = rawPlanner ? JSON.parse(rawPlanner) : null;
        if (planner){ setMonthlyBudget(planner.monthly || 0); setWeeklyBudget(planner.weekly || 0); }
      }catch(e){ console.warn('planner load', e); }
      const bal = merged.reduce((s, it)=> s + (it.amount || 0), 0);
      setBalance(bal);
      const totExp = merged.reduce((s, it)=> s + (it.amount < 0 ? it.amount : 0), 0);
      setTotalExpense(totExp);
    }catch(e){ console.warn(e); }
  }

  const topExp = topExpensesForPeriod(expenses, selectedPeriod);
  const listData = [
    { type: 'header' },
    { type: 'stats' },
    { type: 'bar' },
    { type: 'wallet' },
    { type: 'listblock' },
  ];

  const renderItem = ({ item }) => {
    if (item.type === 'header') return (
      <View style={styles.headerWrap}>
        <View>
          <Text style={styles.hello}>Hi, {user.username}</Text>
          <Text style={styles.sub}>{todayStr}</Text>
        </View>
        <TouchableOpacity style={styles.menuBtn} onPress={() => setMenuOpen(true)}>
          <Text style={styles.menuIcon}>≡</Text>
        </TouchableOpacity>
      </View>
    );

    if (item.type === 'stats') return (
      <View style={styles.statsGrid}>
        <View style={styles.statRow}>
          <View style={[styles.statBox, styles.statBoxGreen]}>
            <Text style={[styles.statLabel, styles.statLabelDark]}>Total Balance</Text>
            <Text style={[styles.statValue, styles.statValueDark]}>Rs {balance}</Text>
          </View>
          <View style={[styles.statBox, styles.statBoxPink]}>
            <Text style={[styles.statLabel, styles.statLabelDark]}>Total Expense</Text>
            <Text style={[styles.statValue, styles.expense]}>-Rs.{Math.abs(totalExpense)}</Text>
          </View>
        </View>

        <View style={styles.statRow}>
          <View style={[styles.statBox, styles.statBoxBlue]}>
            <Text style={[styles.statLabel, styles.statLabelDark]}>Monthly Budget</Text>
            <Text style={[styles.statValue, styles.statValueBlue]}>{formatCurrency(monthlyBudget)}</Text>
          </View>
          <View style={[styles.statBox, styles.statBoxTeal]}>
            <Text style={[styles.statLabel, styles.statLabelDark]}>Weekly Budget</Text>
            <Text style={[styles.statValue, styles.statValueTeal]}>{formatCurrency(weeklyBudget)}</Text>
          </View>
        </View>
      </View>
    );

    if (item.type === 'bar') return (
      <View style={styles.barSection}>
        <View style={styles.barTrack}>
          <View style={[styles.barFill, { width: `${percentRemaining}%` }]} />
        </View>
        <View style={styles.barLabels}>
          <Text style={styles.barLeft}>{percentRemaining}% Remaining</Text>
          <Text style={styles.barRight}>{100 - percentRemaining}% Used</Text>
        </View>
      </View>
    );

    if (item.type === 'wallet') return (
      <TouchableOpacity onPress={() => onNavigate('cash')} activeOpacity={0.9}>
        <View style={styles.walletRow}>
          <View style={styles.walletInfo}>
            <View>
              <Text style={styles.statLabelSmall}>Savings (last month)</Text>
              <Text style={styles.statValueSmall}>{formatCurrency(computeSavingsLastMonth(expenses))}</Text>
            </View>
            <View style={{marginTop:12}}>
              <Text style={styles.statLabelSmall}>Most spent</Text>
              <Text style={styles.statValueSmall}>{computeMostSpentCategory(expenses) || '-'}</Text>
            </View>
          </View>
          <View style={styles.walletIcon}><Text style={{fontSize:40}}>👜</Text></View>
        </View>
      </TouchableOpacity>
    );

    if (item.type === 'listblock') return (
      <View style={styles.bigBox}>
        <View style={styles.tabs}>
          <TouchableOpacity style={styles.tabBtn} onPress={()=>setSelectedPeriod('daily')}>
            <Text style={selectedPeriod==='daily' ? styles.tabActive : styles.tab}>Daily</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tabBtn} onPress={()=>setSelectedPeriod('weekly')}>
            <Text style={selectedPeriod==='weekly' ? styles.tabActive : styles.tab}>Weekly</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tabBtn} onPress={()=>setSelectedPeriod('monthly')}>
            <Text style={selectedPeriod==='monthly' ? styles.tabActive : styles.tab}>Monthly</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.fadeLine} />
        <View style={{paddingTop:6, paddingBottom:6}}>
          <Text style={{fontWeight:'800', fontSize:16, color:'#234d2f'}}>Top Expenditures ({selectedPeriod})</Text>
        </View>

        {topExp.length === 0 ? (
          <Text style={{color:'#6b6b6b', paddingVertical:6}}>No expenditures for selected period.</Text>
        ) : topExp.map((e, idx)=> (
          <View key={idx} style={[styles.expenseRow, {paddingVertical:10}]}>
            <View style={styles.expenseDot} />
            <Text style={styles.expenseCategory}>{e.category}</Text>
            <Text style={styles.expenseAmount}>{formatCurrency(e.amount)}</Text>
          </View>
        ))}
      </View>
    );

    return null;
  };

  return (
    <View style={styles.root}>
      <FlatList
        data={listData}
        keyExtractor={(item, i) => item.id || String(i)}
        renderItem={renderItem}
        scrollEnabled={true}
        contentContainerStyle={{ paddingTop: 20, paddingBottom: 40, paddingHorizontal: 12 }}
        style={{ paddingHorizontal: 12 }}
        scrollIndicatorInsets={{ right: 0 }}
      />
      {/* All JSX is now rendered via FlatList above */}

      <Modal visible={menuOpen} animationType="slide" transparent>
        <View style={styles.modalWrap}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Menu</Text>
            <FlatList
              data={MENU}
              keyExtractor={i=>i.key}
              scrollEnabled={false}
              renderItem={({item})=> (
                <TouchableOpacity style={styles.menuItem} onPress={() => { setMenuOpen(false); onNavigate(item.key); }}>
                  <Text style={styles.menuText}>{item.label}</Text>
                </TouchableOpacity>
              )}
            />

            <View style={{flexDirection:'row', justifyContent:'space-between', marginTop:16}}>
              <TouchableOpacity onPress={() => { setMenuOpen(false); onSignOut(); }}>
                <Text style={{color:'#b00020', fontWeight:'700'}}>Sign out</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setMenuOpen(false)}>
                <Text style={{color:'#234d2f', fontWeight:'700'}}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#e8f7ef' },

  headerWrap: { position:'relative', flexDirection:'row', justifyContent:'flex-start', alignItems:'center', paddingHorizontal:0, paddingTop:20, paddingBottom:16, backgroundColor:'#e8f7ef' },
  hello: { fontSize:28, fontWeight:'800', color:'#234d2f' },
  sub: { color:'#6b6b6b', fontSize:14, marginTop:4 },
  menuBtn: { position:'absolute', right:0, top:16, padding:8, backgroundColor:'#e8f7ef', borderRadius:8, borderWidth:2, borderColor:'#7fcf8f' },
  menuIcon: { fontSize:20, color:'#234d2f' },

  statsRow: { flexDirection:'row', justifyContent:'space-between', paddingHorizontal:0, paddingVertical:14, backgroundColor:'#e8f7ef', gap:0 },
  statCard: { flex:1, padding:8, borderRadius:14, borderWidth:0, marginHorizontal:0 },
  statCardLeft: { backgroundColor:'#fff5f5' },
  statCardRight: { backgroundColor:'#f0f8ff' },
  statLabel: { color:'#2f5f3a', fontSize:13, fontWeight:'600', marginLeft:8 },
  statValue: { fontSize:24, fontWeight:'800', marginTop:8, marginLeft:8, color:'#234d2f' },
  expense: { color:'#1e66d0' },

  // new grid-style stats
  statsGrid: { paddingVertical:6 },
  statRow: { flexDirection:'row', justifyContent:'space-between', marginBottom:12 },
  statBox: { width:'48%', padding:12, borderRadius:14, backgroundColor:'#fff', borderWidth:2 },
  statBoxAlt: { backgroundColor:'#fff' },
  statBoxGreen: { borderColor:'#1e66d0' },
  statBoxPink: { borderColor:'#b00020' },
  statBoxBlue: { borderColor:'#1e66d0' },
  statBoxTeal: { borderColor:'#b00020' },
  statLabelDark: { color:'#234d2f' },
  statValueDark: { color:'#234d2f' },
  statValueBlue: { color:'#1e66d0' },
  statValueTeal: { color:'#b00020' },

  barSection: { marginVertical:14, paddingHorizontal:0, paddingLeft:0, paddingRight:0 },
  barTrack: { height:18, backgroundColor:'#f0fbf6', borderRadius:12, overflow:'hidden', marginBottom:10 },
  barFill: { height:18, backgroundColor:'#7fcf8f' },
  barLabels: { flexDirection:'row', justifyContent:'space-between' },
  barLeft: { color:'#234d2f', fontWeight:'700', fontSize:13 },
  barRight: { color:'#6b6b6b', fontSize:13 },

  walletRow: { width:'100%', alignSelf:'stretch', flexDirection:'row', alignItems:'flex-start', backgroundColor:'#14c8a0', paddingHorizontal:4, paddingVertical:12, marginHorizontal:0, marginVertical:12, borderRadius:14, justifyContent:'space-between' },
  walletIcon: { width:90, height:90, borderRadius:14, backgroundColor:'rgba(255,255,255,0.3)', alignItems:'center', justifyContent:'center', marginRight:8 },
  walletInfo: { flex:1, paddingRight:8, paddingLeft:4, alignItems:'flex-start' },
  walletStats: { alignItems:'flex-end', width:120 },
  statLabelSmall: { fontSize:12, color:'#003a2a', fontWeight:'600' },
  statValueSmall: { fontWeight:'800', color:'#fff', marginTop:4, fontSize:16 },
  small: { color:'#003a2a', marginTop:2, fontSize:12 },

  tabs: { flexDirection:'row', justifyContent:'space-around', backgroundColor:'#fff', paddingVertical:4, marginHorizontal:0, marginVertical:4, borderRadius:0 },
  tabBtn: { paddingHorizontal:8, paddingVertical:6 },
  tab: { color:'#6b6b6b', fontWeight:'600', fontSize:14 },
  tabActive: { backgroundColor:'#e8f7ef', paddingHorizontal:12, paddingVertical:6, borderRadius:16, color:'#234d2f', fontWeight:'800', fontSize:14 },

  expenseRow: { flexDirection:'row', alignItems:'center', paddingHorizontal:0, paddingVertical:12, borderBottomWidth:1, borderColor:'#f0f6f1', backgroundColor:'#fff' },
  expenseDot: { width:12, height:12, borderRadius:6, backgroundColor:'#7fcf8f', marginRight:14 },
  expenseCategory: { flex:1, fontSize:15, fontWeight:'600', color:'#234d2f' },
  expenseAmount: { fontSize:15, fontWeight:'700', color:'#1e66d0' },

  modalWrap: { flex:1, justifyContent:'flex-end', backgroundColor:'rgba(0,0,0,0.4)' },
  modalCard: { backgroundColor:'#fff', padding:20, borderTopLeftRadius:20, borderTopRightRadius:20, paddingBottom:40 },
  modalTitle: { fontSize:20, fontWeight:'800', marginBottom:12, color:'#234d2f' },
  menuItem: { paddingVertical:14, borderBottomWidth:1, borderColor:'#f0f6f1' },
  menuText: { fontSize:16, color:'#234d2f', fontWeight:'600' },
  bigBox: { backgroundColor:'#fff', borderRadius:14, padding:8, marginVertical:8 },
  fadeLine: { height:1, backgroundColor:'rgba(35,77,47,0.08)', marginVertical:6 },
});

// small helpers
function formatCurrency(v){
  if (v == null) return '-';
  return (v>=0? 'Rs.':'-Rs.') + Math.abs(v);
}

function computeSavingsLastMonth(expenses){
  if (!Array.isArray(expenses)) return 0;
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth()-1, 1);
  const end = new Date(now.getFullYear(), now.getMonth(), 1);
  let sum = 0;
  for (const e of expenses){
    const d = new Date(e.date);
    if (d >= start && d < end){ sum += (e.amount || 0); }
  }
  return sum;
}

function computeMostSpentCategory(expenses){
  if (!Array.isArray(expenses) || expenses.length===0) return null;
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth()-1, 1);
  const end = new Date(now.getFullYear(), now.getMonth(), 1);
  const byCat = {};
  for (const e of expenses){
    const d = new Date(e.date);
    if (d >= start && d < end && e.amount < 0){
      byCat[e.category] = (byCat[e.category] || 0) + Math.abs(e.amount);
    }
  }
  let maxCat = null; let maxVal = 0;
  for (const k of Object.keys(byCat)){
    if (byCat[k] > maxVal){ maxVal = byCat[k]; maxCat = k; }
  }
  return maxCat;
}

function topExpensesForPeriod(expenses, period){
  if (!Array.isArray(expenses)) return [];
  const now = new Date();
  let start;
  if (period==='daily') start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  else if (period==='weekly') start = new Date(now.getFullYear(), now.getMonth(), now.getDate()-6);
  else start = new Date(now.getFullYear(), now.getMonth(), now.getDate()-29);

  const filtered = expenses.filter(e=> new Date(e.date) >= start && e.amount < 0);
  // sort by absolute amount desc
  filtered.sort((a,b)=> Math.abs(b.amount) - Math.abs(a.amount));
  return filtered.slice(0,5);
}
