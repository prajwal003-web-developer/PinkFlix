import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, Image, Pressable, RefreshControl, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../theme';
import { fetchHome, IMG } from '../api';
import { Row, HomeSkeleton, ErrorBox, Badge, s } from '../components';

export default function Home({ navigation }) {
  const [tab, setTab] = useState('movie');
  const [data, setData] = useState(null);
  const [err, setErr] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const open = useCallback((i) => navigation.navigate('Detail', { type: i.type, id: i.id }), [navigation]);
  const load = useCallback(async () => {
    try { setErr(null); setData(await fetchHome(tab)); } catch (e) { setErr(e.message); }
    setRefreshing(false);
  }, [tab]);
  useEffect(() => { setData(null); load(); }, [load]);
  const h = data?.hero;
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10 }}>
        <Text style={{ color: C.text, fontSize: 24, fontWeight: '900', flex: 1 }}>Pink<Text style={{ color: C.pink }}>Flix</Text></Text>
        <View style={{ flexDirection: 'row', backgroundColor: C.card, borderRadius: 30, padding: 3 }}>
          {[['movie', 'Movies'], ['tv', 'Series']].map(([k, l]) => (
            <Pressable key={k} onPress={() => setTab(k)} style={{ paddingHorizontal: 16, paddingVertical: 7, borderRadius: 30, backgroundColor: tab === k ? C.pink : 'transparent' }}>
              <Text style={{ color: tab === k ? C.ink : C.muted, fontWeight: '800', fontSize: 13 }}>{l}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      {err ? <ErrorBox msg={err} onRetry={load} /> : !data ? <HomeSkeleton /> : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}
          refreshControl={<RefreshControl refreshing={refreshing} tintColor={C.pink} colors={[C.pink]} progressBackgroundColor={C.card} onRefresh={() => { setRefreshing(true); load(); }} />}>
          {h && (
            <Pressable onPress={() => open(h)} style={{ marginHorizontal: 16, height: 400, borderRadius: 30, overflow: 'hidden', backgroundColor: C.card }}>
              <Image source={{ uri: IMG(h.poster, 'w780') }} style={StyleSheet.absoluteFill} />
              <LinearGradient colors={['transparent', 'rgba(0,0,0,0.95)']} style={[StyleSheet.absoluteFill, { top: '40%' }]} />
              <View style={{ position: 'absolute', bottom: 18, left: 16, right: 16, gap: 8 }}>
                <View style={{ flexDirection: 'row' }}><Badge type={h.type} /></View>
                <Text style={{ color: C.text, fontSize: 28, fontWeight: '900' }} numberOfLines={2}>{h.title}</Text>
                <Text style={{ color: '#ccc' }} numberOfLines={2}>{h.overview}</Text>
                <View style={[s.btn, { alignSelf: 'flex-start', marginTop: 4 }]}><Ionicons name="play" size={16} color={C.ink} /><Text style={s.btnTxt}>Watch now</Text></View>
              </View>
            </Pressable>
          )}
          {data.rows.map((r) => <Row key={r.title} title={r.title} data={r.data} onPress={open} />)}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
