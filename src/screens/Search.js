import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, TextInput, FlatList, Pressable, Image, ActivityIndicator, Keyboard } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../theme';
import { searchAll, IMG } from '../api';
import { useLib } from '../store';
import { Badge, Empty } from '../components';

export default function Search({ navigation }) {
  const lib = useLib();
  const [q, setQ] = useState('');
  const [res, setRes] = useState([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  useEffect(() => {
    const t = q.trim();
    if (t.length < 2) { setRes([]); setBusy(false); setErr(null); return; }
    setBusy(true);
    let live = true;
    const id = setTimeout(async () => {
      try { const r = await searchAll(t); if (live) { setRes(r); setErr(null); } } catch (e) { if (live) setErr(e.message); }
      if (live) setBusy(false);
    }, 400);
    return () => { live = false; clearTimeout(id); };
  }, [q]);
  const open = useCallback((i) => { lib.addSearch(q); Keyboard.dismiss(); navigation.navigate('Detail', { type: i.type, id: i.id }); }, [q, lib, navigation]);
  const showHistory = q.trim().length < 2;
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, margin: 16, borderRadius: 24, paddingHorizontal: 16, borderWidth: 1, borderColor: C.line }}>
        <Ionicons name="search" size={18} color={C.pink} />
        <TextInput value={q} onChangeText={setQ} placeholder="Search movies & series" placeholderTextColor={C.muted} selectionColor={C.pink}
          returnKeyType="search" onSubmitEditing={() => lib.addSearch(q)} style={{ flex: 1, color: C.text, paddingVertical: 13, paddingHorizontal: 10, fontSize: 16 }} />
        {busy ? <ActivityIndicator color={C.pink} /> : q ? <Pressable onPress={() => setQ('')}><Ionicons name="close-circle" size={18} color={C.muted} /></Pressable> : null}
      </View>
      {showHistory ? (
        <FlatList data={lib.searches} keyExtractor={(x) => x} keyboardShouldPersistTaps="handled"
          ListHeaderComponent={lib.searches.length ? (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, marginBottom: 6 }}>
              <Text style={{ color: C.text, fontWeight: '800', fontSize: 16 }}>Recent searches</Text>
              <Pressable onPress={lib.clearSearches}><Text style={{ color: C.pink, fontWeight: '700' }}>Clear all</Text></Pressable>
            </View>) : null}
          ListEmptyComponent={<Empty icon="🔎" text="Search any released movie or series. Recent searches appear here." />}
          renderItem={({ item }) => (
            <Pressable onPress={() => setQ(item)} style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 }}>
              <Ionicons name="time-outline" size={18} color={C.muted} />
              <Text style={{ color: C.text, flex: 1, marginLeft: 12, fontSize: 15 }}>{item}</Text>
              <Pressable hitSlop={12} onPress={() => lib.removeSearch(item)}><Ionicons name="close" size={18} color={C.muted} /></Pressable>
            </Pressable>)} />
      ) : (
        <FlatList data={res} keyExtractor={(i) => `${i.type}${i.id}`} keyboardShouldPersistTaps="handled" initialNumToRender={8} windowSize={7}
          ListEmptyComponent={err ? <Empty icon="⚠️" text={err} /> : !busy ? <Empty icon="🎬" text={`No released titles found for "${q.trim()}".`} /> : null}
          renderItem={({ item }) => (
            <Pressable onPress={() => open(item)} style={({ pressed }) => ({ flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 8, gap: 14, opacity: pressed ? 0.6 : 1 })}>
              <Image source={{ uri: IMG(item.poster, 'w185') }} style={{ width: 70, height: 105, borderRadius: 16, backgroundColor: C.card }} />
              <View style={{ flex: 1, justifyContent: 'center', gap: 6 }}>
                <View style={{ flexDirection: 'row' }}><Badge type={item.type} /></View>
                <Text style={{ color: C.text, fontSize: 16, fontWeight: '700' }} numberOfLines={2}>{item.title}</Text>
                <Text style={{ color: C.muted }}>{item.date.slice(0, 4)}  ★ {item.rating.toFixed(1)}</Text>
              </View>
            </Pressable>)} />
      )}
    </SafeAreaView>
  );
}
