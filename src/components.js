import React, { memo, useEffect, useRef } from 'react';
import { View, Text, Image, Pressable, FlatList, Animated, StyleSheet } from 'react-native';
import { C } from './theme';
import { IMG } from './api';

export const Badge = ({ type }) => (
  <View style={[s.badge, type === 'tv' ? s.badgeTv : s.badgeMovie]}>
    <Text style={[s.badgeTxt, type === 'tv' && { color: C.pink }]}>{type === 'tv' ? 'SERIES' : 'MOVIE'}</Text>
  </View>
);
export const Card = memo(({ item, onPress, w = 118 }) => (
  <Pressable onPress={() => onPress(item)} style={({ pressed }) => ({ width: w, opacity: pressed ? 0.7 : 1 })}>
    <Image source={{ uri: IMG(item.poster) }} style={[s.poster, { width: w, height: w * 1.5 }]} />
    <View style={s.cardBadge}><Badge type={item.type} /></View>
    <Text numberOfLines={1} style={s.cardTitle}>{item.title}</Text>
    <Text style={s.cardSub}>{item.date.slice(0, 4)}  ★ {item.rating.toFixed(1)}</Text>
  </Pressable>
));
export const Row = ({ title, data, onPress }) => (
  <View style={{ marginTop: 22 }}>
    <Text style={s.h2}>{title}</Text>
    <FlatList horizontal data={data} keyExtractor={(i) => `${i.type}${i.id}`} showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }} initialNumToRender={5} windowSize={5}
      renderItem={({ item }) => <Card item={item} onPress={onPress} />} />
  </View>
);
export const Pulse = ({ style }) => {
  const a = useRef(new Animated.Value(0.35)).current;
  useEffect(() => {
    const l = Animated.loop(Animated.sequence([Animated.timing(a, { toValue: 0.8, duration: 700, useNativeDriver: true }), Animated.timing(a, { toValue: 0.35, duration: 700, useNativeDriver: true })]));
    l.start(); return () => l.stop();
  }, [a]);
  return <Animated.View style={[{ backgroundColor: C.card, borderRadius: 18, opacity: a }, style]} />;
};
export const HomeSkeleton = () => (
  <View style={{ padding: 16 }}>
    <Pulse style={{ height: 400, borderRadius: 20 }} />
    <View style={{ marginTop: 26, flexDirection: 'row', gap: 12 }}>
      {[0, 1, 2].map((i) => <Pulse key={i} style={{ width: 118, height: 177 }} />)}
    </View>
  </View>
);
export const Empty = ({ icon, text }) => (
  <View style={{ alignItems: 'center', paddingTop: 80, paddingHorizontal: 40 }}>
    <Text style={{ fontSize: 40 }}>{icon}</Text>
    <Text style={{ color: C.muted, textAlign: 'center', marginTop: 12, lineHeight: 20 }}>{text}</Text>
  </View>
);
export const ErrorBox = ({ msg, onRetry }) => (
  <View style={{ alignItems: 'center', padding: 40, gap: 14 }}>
    <Text style={{ color: C.text, textAlign: 'center' }}>{msg}</Text>
    <Pressable onPress={onRetry} style={s.btn}><Text style={s.btnTxt}>Try again</Text></Pressable>
  </View>
);
export const Footer = () => (
  <View style={s.footer}><Text style={s.footerTxt}>Made by <Text style={{ color: C.pink, fontWeight: '700' }}>Prajwal Neupane</Text></Text></View>
);
export const s = StyleSheet.create({
  h2: { color: C.text, fontSize: 18, fontWeight: '800', marginLeft: 16, marginBottom: 10 },
  poster: { borderRadius: 18, backgroundColor: C.card },
  cardBadge: { position: 'absolute', top: 6, left: 6 },
  cardTitle: { color: C.text, fontSize: 13, fontWeight: '600', marginTop: 7 },
  cardSub: { color: C.muted, fontSize: 11, marginTop: 2 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  badgeMovie: { backgroundColor: 'rgba(255,138,196,0.92)' },
  badgeTv: { backgroundColor: 'rgba(20,16,21,0.85)', borderWidth: 1, borderColor: 'rgba(255,138,196,0.6)' },
  badgeTxt: { color: C.ink, fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  btn: { backgroundColor: C.pink, paddingHorizontal: 22, paddingVertical: 14, borderRadius: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  btnTxt: { color: C.ink, fontWeight: '800', fontSize: 15 },
  btnGhost: { backgroundColor: 'rgba(255,255,255,0.08)' },
  footer: { backgroundColor: C.bg, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line, paddingVertical: 6, alignItems: 'center' },
  footerTxt: { color: C.muted, fontSize: 11 },
});
