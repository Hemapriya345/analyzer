import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, FlatList, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'planner_data';

export default function PlannerScreen({ onBack }){
  const [monthly, setMonthly] = useState('');
  const [weekly, setWeekly] = useState('');
  const [categories, setCategories] = useState([
    { id: 'food', name: 'Food', amount: '' },
    { id: 'transport', name: 'Transportation', amount: '' },
    { id: 'medicine', name: 'Medicine', amount: '' },
    { id: 'gifts', name: 'Gifts', amount: '' },
  ]);
  const [newCat, setNewCat] = useState('');

  useEffect(()=>{ load(); },[]);

  async function load(){
    try{
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if(raw){
        const obj = JSON.parse(raw);
        setMonthly(String(obj.monthly || ''));
        setWeekly(String(obj.weekly || ''));
        setCategories((obj.categories || []).map(c=>({ id: c.id || String(Math.random()), name:c.name, amount: String(c.amount || '') })));
      }
    }catch(e){ console.warn(e); }
  }

  function sumCategories(){
    return categories.reduce((s,c)=> s + (Number(c.amount) || 0), 0);
  }

  function remaining(){
    return (Number(monthly) || 0) - sumCategories();
  }

  function updateCategoryAmount(id, value){
    const next = categories.map(c=> c.id === id ? { ...c, amount: value } : c);
    setCategories(next);
  }

  function addCategory(){
    const name = (newCat || '').trim();
    if(!name) return Alert.alert('Enter a category name');
    const id = name.toLowerCase().replace(/\s+/g,'-') + '-' + Date.now();
    setCategories([{ id, name, amount: '' }, ...categories]);
    setNewCat('');
  }

  async function save(){
    const m = Number(monthly) || 0;
    const w = Number(weekly) || 0;
    const total = sumCategories();
    if(total > m) return Alert.alert('Category totals exceed monthly budget');
    const payload = { monthly: m, weekly: w, categories: categories.map(c=> ({ id:c.id, name:c.name, amount: Number(c.amount)||0 })) };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    Alert.alert('Saved');
  }

  const over = sumCategories() > (Number(monthly) || 0);

  return (
    <View style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={onBack}><Text style={s.back}>◀ Back</Text></TouchableOpacity>
        <Text style={s.title}>Planner</Text>
        <View style={{width:60}} />
      </View>

      <FlatList
        data={[1]}
        keyExtractor={()=> 'p'}
        renderItem={()=> (
          <View>
            <View style={s.box}>
              <Text style={s.boxTitle}>Set Your Overall Budget</Text>
              <Text style={s.label}>Monthly Budget</Text>
              <TextInput style={s.input} keyboardType='numeric' value={monthly} onChangeText={setMonthly} placeholder='Enter amount' />
              <Text style={s.label}>Weekly Budget</Text>
              <TextInput style={s.input} keyboardType='numeric' value={weekly} onChangeText={setWeekly} placeholder='Enter amount' />
            </View>

            <View style={s.box}>
              <Text style={s.boxTitle}>Category Budgets</Text>
              <View style={{paddingVertical:6}}>
                <View style={s.catRowHeader}>
                  <Text style={{flex:1,fontWeight:'700'}}>Category</Text>
                  <Text style={{width:120,fontWeight:'700'}}>Amount</Text>
                </View>
                <FlatList data={categories} keyExtractor={i=>i.id} renderItem={({item})=> (
                  <View style={s.catRow}>
                    <Text style={{flex:1}}>{item.name}</Text>
                    <TextInput style={s.catInput} keyboardType='numeric' value={item.amount} onChangeText={v=>updateCategoryAmount(item.id, v)} placeholder='0' />
                  </View>
                )} />

                <View style={s.addRow}>
                  <TextInput style={[s.input, {flex:1, marginRight:8}]} value={newCat} onChangeText={setNewCat} placeholder='+Add Category' />
                  <TouchableOpacity style={s.addBtn} onPress={addCategory}><Text style={{color:'#fff', fontWeight:'700'}}>Add</Text></TouchableOpacity>
                </View>

                <View style={{marginTop:8}}>
                  <Text style={{fontWeight:'700'}}>Total allocated: {sumCategories()}</Text>
                  <Text style={{color: over ? '#b00020' : '#234d2f'}}>{over ? 'Over monthly budget' : `Remaining: ${remaining()}`}</Text>
                </View>
              </View>
            </View>

            <View style={{padding:18}}>
              <TouchableOpacity style={[s.saveBtn, over && {backgroundColor:'#bbb'}]} onPress={save} disabled={over}><Text style={s.saveText}>Save</Text></TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  container:{flex:1, backgroundColor:'#e8f7ef'},
  header:{flexDirection:'row', alignItems:'center', justifyContent:'space-between', padding:12, paddingTop:40},
  back:{color:'#234d2f', fontWeight:'700'},
  title:{fontSize:20, fontWeight:'800', color:'#234d2f'},
  box:{backgroundColor:'#dff6ef', margin:12, padding:12, borderRadius:12},
  boxTitle:{fontWeight:'800', marginBottom:8, color:'#234d2f'},
  label:{color:'#234d2f', marginTop:8, marginBottom:6},
  input:{backgroundColor:'#fff', padding:10, borderRadius:8, borderWidth:1, borderColor:'#eee'},
  catRowHeader:{flexDirection:'row', paddingVertical:6, paddingHorizontal:4},
  catRow:{flexDirection:'row', alignItems:'center', paddingVertical:8, paddingHorizontal:4},
  catInput:{width:120, backgroundColor:'#fff', padding:8, borderRadius:8, borderWidth:1, borderColor:'#eee', textAlign:'right'},
  addRow:{flexDirection:'row', alignItems:'center', marginTop:8},
  addBtn:{backgroundColor:'#14c8a0', padding:10, borderRadius:8},
  saveBtn:{backgroundColor:'#234d2f', padding:14, borderRadius:20, alignItems:'center'},
  saveText:{color:'#fff', fontWeight:'800'},
});
