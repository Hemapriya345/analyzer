import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function AchievementScreen({ onBack }){
  return (
    <View style={s.container}>
      <View style={s.header}><TouchableOpacity onPress={onBack}><Text style={s.back}>‹ Back</Text></TouchableOpacity></View>
      <Text style={s.title}>Achievement</Text>
      <View style={s.badgeShelf}>
        <Text style={s.sectionTitle}>Badge Shelf</Text>
        <View style={s.badgeGrid}>
          <View style={[s.badge, s.lockedBadge]}>
            <Text style={s.badgeIcon}>🔒</Text>
            <Text style={s.badgeText}>Budget Hero</Text>
          </View>
          <View style={s.badge}>
            <Text style={s.badgeIcon}>🏅</Text>
            <Text style={s.badgeText}>Starter</Text>
          </View>
          <View style={[s.badge, s.lockedBadge]}>
            <Text style={s.badgeIcon}>🔒</Text>
            <Text style={s.badgeText}>Mindful Saver</Text>
          </View>
          <View style={[s.badge, s.lockedBadge]}>
            <Text style={s.badgeIcon}>🔒</Text>
            <Text style={s.badgeText}>30-Day Champion</Text>
          </View>
          <View style={[s.badge, s.lockedBadge]}>
            <Text style={s.badgeIcon}>🔒</Text>
            <Text style={s.badgeText}>No Spend Day</Text>
          </View>
          <View style={[s.badge, s.lockedBadge]}>
            <Text style={s.badgeIcon}>🔒</Text>
            <Text style={s.badgeText}>Savings Master</Text>
          </View>
        </View>
      </View>
      <View style={s.predictionsCard}>
        <Text style={s.sectionTitle}>AI Predictions</Text>
        <Text style={s.subtitle}>Here’s what you can unlock next week:</Text>
        <View style={s.list}>
          <Text style={s.listItem}>• 10-Day Consistency Badge</Text>
          <Text style={s.listItem}>• Savings Booster Badge</Text>
        </View>
        <TouchableOpacity style={s.button}>
          <Text style={s.buttonText}>View detailed forecast</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container:{flex:1,padding:18,backgroundColor:'#e8f7ef'},
  header:{height:40,justifyContent:'center'},
  back:{color:'#234d2f'},
  title:{fontSize:20,fontWeight:'700',marginTop:12,color:'#234d2f'},
  badgeShelf: { marginTop: 20 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#234d2f', marginBottom: 10 },
  badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  badge: { width: '30%', alignItems: 'center', marginBottom: 20, padding: 10, backgroundColor: '#fff', borderRadius: 8, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  lockedBadge: { opacity: 0.5 },
  badgeIcon: { fontSize: 24, marginBottom: 5 },
  badgeText: { fontSize: 12, textAlign: 'center', color: '#234d2f' },
  predictionsCard: { marginTop: 20, padding: 15, backgroundColor: '#fff', borderRadius: 8, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  subtitle: { fontSize: 14, color: '#6b6b6b', marginBottom: 10 },
  list: { marginBottom: 15 },
  listItem: { fontSize: 14, color: '#234d2f', marginBottom: 5 },
  button: { alignSelf: 'flex-start' },
  buttonText: { fontSize: 14, color: '#007bff', textDecorationLine: 'underline' }
});
