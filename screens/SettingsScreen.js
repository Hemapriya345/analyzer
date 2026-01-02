import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function SettingsScreen({ onBack }){
  return (
    <View style={s.container}>
      <View style={s.header}><TouchableOpacity onPress={onBack}><Text style={s.back}>‹ Back</Text></TouchableOpacity></View>
      <Text style={s.title}>Settings</Text>
      <Text style={s.note}>(Placeholder page)</Text>
    </View>
  );
}

const s = StyleSheet.create({
  container:{flex:1,padding:18,backgroundColor:'#e8f7ef'},
  header:{height:40,justifyContent:'center'},
  back:{color:'#234d2f'},
  title:{fontSize:20,fontWeight:'700',marginTop:12,color:'#234d2f'},
  note:{marginTop:8,color:'#6b6b6b'}
});
