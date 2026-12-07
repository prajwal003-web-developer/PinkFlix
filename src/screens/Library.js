import React, { useState } from 'react';
import { View, Text, FlatList, Pressable, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../theme';
import { IMG } from '../api';
import { useLib } from '../store';
import { Badge, Empty } from '../components';

const TABS = [['history', 'History'], ['later', 'Watch later'], ['searches', 'Searches']];
export default function Library({ navigation }) {
  const lib = useLib();
  const [tab, setTab] = useState('history');
  const data = lib[tab];
  const go = (i) => navigation.navigate('Detail', { type: i.type, id: i.id });
  const clear = tab === 'history' ? lib.clearHistory : tab === 'searches' ? lib.clearSearches : null;
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: 16 }}>
        <Text style={{ color: C.text, fontSize: 24, fontWeight: '900', flex: 1 }}>Library</Text>
        {clear && data.length > 0 && <Pressable onPress={clear}><Text style={{ color: C.pink, fontWeight: '700' }}>Clear all</Text></Pressable>}
      </View>
      <View style={{ flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 8 }}>
        {TABS.map(([k, l]) => (
          <Pressable key={k} onPress={() => setTab(k)} style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: tab === k ? C.pink : C.card }}>
            <Text style={{ color: tab === k ? C.ink : C.muted, fontWeight: '800', fontSize: 13 }}>{l}{lib[k].length ? ` ${lib[k].length}` : ''}</Text>
          </Pressable>))}
      </View>
      <FlatList data={data} keyExtractor={(i) => (typeof i === 'string' ? i : `${i.type}${i.id}`)} initialNumToRender={10} windowSize={7}
        ListEmptyComponent={<Empty icon={tab === 'later' ? '🔖' : tab === 'searches' ? '🔎' : '🕘'}
          text={tab === 'history' ? 'Titles you open show up here.' : tab === 'later' ? 'Tap the bookmark on any title to save it for later.' : 'Your search history will appear here.'} />}
        renderItem={({ item }) => tab === 'searches' ? (
          <Pressable onPress={() => navigation.navigate('Search')} style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14 }}>
            <Ionicons name="time-outline" size={18} color={C.muted} />
            <Text style={{ color: C.text, flex: 1, marginLeft: 12 }}>{item}</Text>
            <Pressable hitSlop={12} onPress={() => lib.removeSearch(item)}><Ionicons name="close" size={18} color={C.muted} /></Pressable>
          </Pressable>
        ) : (
          <Pressable onPress={() => go(item)} style={{ flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 8, gap: 14 }}>
            <Image source={{ uri: IMG(item.poster, 'w185') }} style={{ width: 64, height: 96, borderRadius: 16, backgroundColor: C.card }} />
            <View style={{ flex: 1, justifyContent: 'center', gap: 6 }}>
              <View style={{ flexDirection: 'row' }}><Badge type={item.type} /></View>
              <Text style={{ color: C.text, fontSize: 16, fontWeight: '700' }} numberOfLines={2}>{item.title}</Text>
              <Text style={{ color: C.muted, fontSize: 12 }}>{item.date.slice(0, 4)}  ★ {item.rating.toFixed(1)}</Text>
            </View>
            <Pressable hitSlop={12} style={{ justifyContent: 'center' }} onPress={() => (tab === 'history' ? lib.removeHistory(item) : lib.toggleLater(item))}>
              <Ionicons name="trash-outline" size={20} color={C.muted} />
            </Pressable>
          </Pressable>)} />
    </SafeAreaView>
  );
}
