import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Dimensions, ScrollView, RefreshControl } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { LineChart, PieChart, BarChart } from 'react-native-chart-kit';
import AsyncStorage from '@react-native-async-storage/async-storage';

const screenWidth = Dimensions.get('window').width;

export default function AnalyticsScreen({ onBack }) {
  const [selectedDate, setSelectedDate] = useState('');
  const [expenses, setExpenses] = useState([]);
  const [dayExpenses, setDayExpenses] = useState([]);
  const [monthData, setMonthData] = useState([]);
  const [weekData, setWeekData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadExpenses();
  }, []);

  useEffect(() => {
    if (selectedDate) {
      filterDayExpenses();
    }
    computeGraphs();
  }, [selectedDate, expenses]);



  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await loadExpenses();
    setRefreshing(false);
  }, []);

  const loadExpenses = async () => {
    try {
      const raw = await AsyncStorage.getItem('expo_expenses');
      const arr = raw ? JSON.parse(raw) : [];
      const rawCash = await AsyncStorage.getItem('expo_cash');
      const cashArr = rawCash ? JSON.parse(rawCash) : [];
      const merged = arr.concat(cashArr.map(c => ({ ...c })));
      // Filter out invalid amounts
      const validExpenses = merged.filter(e => e.amount !== null && e.amount !== undefined && isFinite(e.amount));
      setExpenses(validExpenses);
    } catch (e) {
      console.warn('Error loading expenses:', e);
      setExpenses([]);
    }
  };

  const filterDayExpenses = () => {
    const day = new Date(selectedDate);
    const filtered = expenses.filter(e => {
      const eDate = new Date(e.date);
      return eDate.toDateString() === day.toDateString() && e.amount < 0 && isFinite(e.amount);
    });
    setDayExpenses(filtered);
  };

  const computeGraphs = () => {
    // Monthwise: last 12 months
    const now = new Date();
    const months = [];
    for (let i = 11; i >= 0; i--) {
      const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const nextMonth = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      const sum = expenses.reduce((s, e) => {
        const d = new Date(e.date);
        if (d >= month && d < nextMonth && e.amount < 0 && isFinite(Math.abs(e.amount))) {
          s += Math.abs(e.amount);
        }
        return s;
      }, 0);
      months.push({
        month: month.toLocaleString('default', { month: 'short' }),
        amount: isFinite(sum) ? sum : 0
      });
    }
    setMonthData(months);

    // Weekwise: last 12 weeks
    const weeks = [];
    for (let i = 11; i >= 0; i--) {
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - (i * 7) - now.getDay());
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      const sum = expenses.reduce((s, e) => {
        const d = new Date(e.date);
        if (d >= weekStart && d <= weekEnd && e.amount < 0 && isFinite(Math.abs(e.amount))) {
          s += Math.abs(e.amount);
        }
        return s;
      }, 0);
      weeks.push({
        week: `W${12 - i}`,
        amount: isFinite(sum) ? sum : 0
      });
    }
    setWeekData(weeks);

    // Category wise
    const catMap = {};
    expenses.forEach(e => {
      if (e.amount < 0 && isFinite(Math.abs(e.amount))) {
        const cat = e.category || 'Other';
        catMap[cat] = (catMap[cat] || 0) + Math.abs(e.amount);
      }
    });
    const cats = Object.keys(catMap).map(k => ({
      name: k,
      amount: isFinite(catMap[k]) ? catMap[k] : 0,
      color: getRandomColor(),
      legendFontColor: '#7F7F7F',
      legendFontSize: 15
    }));
    setCategoryData(cats);
  };

  const getRandomColor = () => {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
      color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
  };

  // Safe data for charts
  const safeMonthData = monthData.map(d => ({ ...d, amount: isFinite(d.amount) ? d.amount : 0 }));
  const safeWeekData = weekData.map(d => ({ ...d, amount: isFinite(d.amount) ? d.amount : 0 }));
  const safeCategoryData = categoryData.map(d => ({ ...d, amount: isFinite(d.amount) ? d.amount : 0 }));

  return (
    <ScrollView
      style={s.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={s.header}>
        <TouchableOpacity onPress={onBack}>
          <Text style={s.back}>‹ Back</Text>
        </TouchableOpacity>
      </View>
      <Text style={s.title}>Analytics</Text>
      <Calendar
        onDayPress={(day) => setSelectedDate(day.dateString)}
        markedDates={{
          [selectedDate]: { selected: true, marked: true, selectedColor: '#14c8a0' }
        }}
        theme={{
          backgroundColor: '#e8f7ef',
          calendarBackground: '#fff',
          textSectionTitleColor: '#234d2f',
          selectedDayBackgroundColor: '#14c8a0',
          selectedDayTextColor: '#fff',
          todayTextColor: '#14c8a0',
          dayTextColor: '#234d2f',
          textDisabledColor: '#d9e1e8',
          dotColor: '#14c8a0',
          selectedDotColor: '#fff',
          arrowColor: '#234d2f',
          monthTextColor: '#234d2f',
          indicatorColor: '#14c8a0',
          textDayFontWeight: '300',
          textMonthFontWeight: 'bold',
          textDayHeaderFontWeight: '300',
          textDayFontSize: 16,
          textMonthFontSize: 18,
          textDayHeaderFontSize: 14
        }}
      />
      {selectedDate && (
        <View style={s.dayExpenses}>
          <Text style={s.subTitle}>Expenses on {new Date(selectedDate).toDateString()}</Text>
          {dayExpenses.length === 0 ? (
            <Text style={s.note}>No expenses for this day.</Text>
          ) : (
            <FlatList
              data={dayExpenses}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <View style={s.expenseItem}>
                  <Text>{item.category || 'Spend'}</Text>
                  <Text>Rs {Math.abs(item.amount).toFixed(2)}</Text>
                </View>
              )}
            />
          )}
        </View>
      )}
      <View style={s.graphs}>
        <Text style={s.subTitle}>Monthly Expenses</Text>
        {safeMonthData.length > 0 && (
          <LineChart
            data={{
              labels: safeMonthData.map(d => d.month),
              datasets: [{ data: safeMonthData.map(d => d.amount) }]
            }}
            width={screenWidth - 36}
            height={220}
            chartConfig={{
              backgroundColor: '#e8f7ef',
              backgroundGradientFrom: '#e8f7ef',
              backgroundGradientTo: '#e8f7ef',
              decimalPlaces: 2,
              color: (opacity = 1) => `rgba(20, 200, 160, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(35, 77, 47, ${opacity})`,
              style: { borderRadius: 16 },
              propsForDots: { r: '6', strokeWidth: '2', stroke: '#14c8a0' }
            }}
            bezier
            style={{ marginVertical: 8, borderRadius: 16 }}
          />
        )}
        <Text style={s.subTitle}>Weekly Expenses</Text>
        {safeWeekData.length > 0 && (
          <LineChart
            data={{
              labels: safeWeekData.map(d => d.week),
              datasets: [{ data: safeWeekData.map(d => d.amount) }]
            }}
            width={screenWidth - 36}
            height={220}
            chartConfig={{
              backgroundColor: '#e8f7ef',
              backgroundGradientFrom: '#e8f7ef',
              backgroundGradientTo: '#e8f7ef',
              decimalPlaces: 2,
              color: (opacity = 1) => `rgba(20, 200, 160, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(35, 77, 47, ${opacity})`,
              style: { borderRadius: 16 },
              propsForDots: { r: '6', strokeWidth: '2', stroke: '#14c8a0' }
            }}
            bezier
            style={{ marginVertical: 8, borderRadius: 16 }}
          />
        )}
        <Text style={s.subTitle}>Category Expenses</Text>
        {safeCategoryData.length > 0 && (
          <>
            <PieChart
              data={safeCategoryData}
              width={screenWidth - 36}
              height={220}
              chartConfig={{
                backgroundColor: '#e8f7ef',
                backgroundGradientFrom: '#e8f7ef',
                backgroundGradientTo: '#e8f7ef',
                decimalPlaces: 2,
                color: '#14c8a0',
                labelColor: (opacity = 1) => `rgba(35, 77, 47, ${opacity})`,
                style: { borderRadius: 16 }
              }}
              accessor="amount"
              backgroundColor="transparent"
              paddingLeft="15"
              absolute
            />
            <BarChart
              data={{
                labels: safeCategoryData.map(d => d.name.length > 6 ? d.name.substring(0, 6) + '...' : d.name),
                datasets: [{ data: safeCategoryData.map(d => d.amount) }]
              }}
              width={screenWidth - 36}
              height={220}
              chartConfig={{
                backgroundColor: '#e8f7ef',
                backgroundGradientFrom: '#e8f7ef',
                backgroundGradientTo: '#e8f7ef',
                decimalPlaces: 2,
                color: '#14c8a0',
                labelColor: (opacity = 1) => `rgba(35, 77, 47, ${opacity})`,
                style: { borderRadius: 16 }
              }}
              style={{ marginVertical: 8, borderRadius: 16 }}
              showValuesOnTopOfBars
            />
          </>
        )}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, padding: 18, backgroundColor: '#e8f7ef' },
  header: { height: 40, justifyContent: 'center' },
  back: { color: '#234d2f' },
  title: { fontSize: 20, fontWeight: '700', marginTop: 12, color: '#234d2f' },
  note: { marginTop: 8, color: '#6b6b6b' },
  subTitle: { fontSize: 16, fontWeight: '600', marginTop: 12, color: '#234d2f' },
  dayExpenses: { marginTop: 12 },
  expenseItem: { flexDirection: 'row', justifyContent: 'space-between', padding: 8, borderBottomWidth: 1, borderColor: '#f0f6f1' },
  graphs: { marginTop: 12, marginBottom: 20 }
});
