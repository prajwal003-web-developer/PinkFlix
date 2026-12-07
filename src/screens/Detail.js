import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, Image, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../theme';
import { fetchDetail, fetchSeason, IMG } from '../api';
import { useLib } from '../store';
import { Row, Pulse, ErrorBox, Badge, s } from '../components';

export default function Detail({ route, navigation }) {
  const { type, id } = route.params;
  const lib = useLib();
  const [d, setD] = useState(null);
  const [err, setErr] = useState(null);
  const [season, setSeason] = useState(1);
  const [eps, setEps] = useState([]);
  const load = useCallback(async () => {
    try {
      setErr(null); setD(null);
      const r = await fetchDetail(type, id);
      setD(r); lib.addHistory(r);
      if (type === 'tv' && r.seasons[0]) setSeason(r.seasons[0].season_number);
    } catch (e) { setErr(e.message); }
  }, [type, id]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (type !== 'tv' || !d) return;
    let live = true; setEps([]);
    fetchSeason(id, season).then((e) => live && setEps(e)).catch(() => {});
    return () => { live = false; };
  }, [season, d && d.id]);
  const play = (sn, ep) => navigation.navigate('Watch', { type, id, season: sn, episode: ep });
  const later = d && lib.isLater(d);
  const open = (i) => navigation.push('Detail', { type: i.type, id: i.id });
  if (err) return <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}><ErrorBox msg={err} onRetry={load} /></SafeAreaView>;
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
        <View style={{ height: 440, backgroundColor: C.card }}>
          {d ? <Image source={{ uri: IMG(d.backdrop || d.poster, 'w780') }} style={{ width: '100%', height: '100%' }} resizeMode="cover" /> : <Pulse style={{ flex: 1, borderRadius: 0 }} />}
          <LinearGradient colors={['rgba(0,0,0,0.5)', 'transparent', '#000']} locations={[0, 0.4, 1]} style={StyleSheet.absoluteFill} />
          {d && d.trailerKey && (
            <Pressable onPress={() => play(season, 1)} style={{ position: 'absolute', top: '36%', alignSelf: 'center', width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(255,138,196,0.94)', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="play" size={28} color={C.ink} style={{ marginLeft: 3 }} />
            </Pressable>)}
        </View>
        <SafeAreaView edges={['top']} style={{ position: 'absolute', top: 0, left: 0 }}>
          <Pressable onPress={() => navigation.goBack()} style={{ margin: 12, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="chevron-back" size={22} color="#fff" />
          </Pressable>
        </SafeAreaView>
        {d && (
          <View style={{ paddingHorizontal: 16, marginTop: -60, gap: 10 }}>
            <View style={{ flexDirection: 'row' }}><Badge type={d.type} /></View>
            <Text style={{ color: C.text, fontSize: 30, fontWeight: '900' }}>{d.title}</Text>
            {!!d.tagline && <Text style={{ color: C.pink, fontStyle: 'italic' }}>{d.tagline}</Text>}
            <Text style={{ color: C.muted }}>
              {d.date.slice(0, 4)}  ★ {d.rating.toFixed(1)}{d.runtime ? `  ${d.runtime} min` : ''}{d.type === 'tv' ? `  ${d.seasons.length} season${d.seasons.length === 1 ? '' : 's'}` : ''}
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {d.genres.map((g) => <View key={g} style={{ borderWidth: 1, borderColor: C.line, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 4 }}><Text style={{ color: C.text, fontSize: 12 }}>{g}</Text></View>)}
            </View>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
              <Pressable onPress={() => play(season, 1)} style={[s.btn, { flex: 1 }]}><Ionicons name="play" size={18} color={C.ink} /><Text style={s.btnTxt}>{d.type === 'tv' ? `Play S${season} E1` : 'Play'}</Text></Pressable>
              <Pressable onPress={() => lib.toggleLater(d)} style={[s.btn, s.btnGhost, { paddingHorizontal: 18 }]}>
                <Ionicons name={later ? 'bookmark' : 'bookmark-outline'} size={20} color={C.pink} />
              </Pressable>
            </View>
            <Text style={{ color: '#ddd', lineHeight: 22, marginTop: 6 }}>{d.overview || 'No overview available.'}</Text>

            <Text style={[s.h2, { marginLeft: 0, marginTop: 16 }]}>Watchability</Text>
            {d.providers.length ? (
              <View style={{ gap: 8 }}>
                <Text style={{ color: C.muted, fontSize: 12 }}>{d.providerKinds.stream ? 'Streaming' : 'Rent or buy'} in your region</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                  {d.providers.slice(0, 8).map((p) => <Image key={p.provider_id} source={{ uri: IMG(p.logo_path, 'w92') }} style={{ width: 46, height: 46, borderRadius: 10 }} />)}
                </View>
              </View>
            ) : <Text style={{ color: C.muted }}>No streaming info available for your region.</Text>}

            {d.type === 'tv' && d.seasons.length > 0 && (
              <View>
                <Text style={[s.h2, { marginLeft: 0, marginTop: 16 }]}>Episodes</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginBottom: 10 }}>
                  {d.seasons.map((x) => (
                    <Pressable key={x.id} onPress={() => setSeason(x.season_number)} style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: season === x.season_number ? C.pink : C.card }}>
                      <Text style={{ color: season === x.season_number ? C.ink : C.muted, fontWeight: '800' }}>Season {x.season_number}</Text>
                    </Pressable>))}
                </ScrollView>
                {eps.map((e) => (
                  <Pressable key={e.id} onPress={() => play(season, e.episode_number)} style={{ flexDirection: 'row', gap: 12, paddingVertical: 8 }}>
                    <Image source={{ uri: IMG(e.still_path, 'w300') }} style={{ width: 120, height: 68, borderRadius: 8, backgroundColor: C.card }} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: C.text, fontWeight: '700' }} numberOfLines={1}>{e.episode_number}. {e.name}</Text>
                      <Text style={{ color: C.muted, fontSize: 12, marginTop: 3 }} numberOfLines={2}>{e.overview}</Text>
                    </View>
                  </Pressable>))}
              </View>
            )}
          </View>
        )}
        {d && d.similar.length > 0 && <Row title="More like this" data={d.similar} onPress={open} />}
      </ScrollView>
    </View>
  );
}
