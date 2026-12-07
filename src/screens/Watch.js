import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { View, Text, Pressable, ActivityIndicator, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../theme';
import { fetchTrailerKey, fetchDetail } from '../api';
import { s } from '../components';

const PLAYER_BASE = 'https://prajwal003-web-developer.github.io/LoveBox/';
const ALLOWED = [PLAYER_BASE, 'https://vidly.pro', 'about:blank'];

// Route: /watch/:type/:id/:season?/:episode?   (type = movie | tv | anime)
export default function Watch({ route, navigation }) {
  const { type, id } = route.params;
  const season = Number(route.params.season) || 1;
  const episode = Number(route.params.episode) || 1;
  const isSeries = type === 'tv' || type === 'anime';

  const [mode, setMode] = useState('player'); // 'player' | 'trailer'
  const [trailerKey, setTrailerKey] = useState(undefined);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);

  // Title + trailer (anime has no TMDB-style trailer lookup assumed, so it's skipped)
  useEffect(() => {
    let live = true;
    if (type === 'anime') {
      setTrailerKey(null);
    } else {
      fetchTrailerKey(type, id).then((k) => live && setTrailerKey(k)).catch(() => live && setTrailerKey(null));
    }
    fetchDetail(type, id).then((d) => live && setTitle(d.title)).catch(() => {});
    return () => { live = false; };
  }, [type, id]);

  const playerUrl = useMemo(() => {
    if (mode === 'trailer') {
      return trailerKey
        ? `https://www.youtube.com/embed/${trailerKey}?autoplay=1&playsinline=1&rel=0`
        : '';
    }
    const q = new URLSearchParams({ type, id: String(id) });
    if (type === 'tv') {
      q.set('season', String(season));
      q.set('episode', String(episode));
    } else if (type === 'anime') {
      q.set('episode', String(episode));
    }
    return `${PLAYER_BASE}?${q.toString()}`;
  }, [mode, trailerKey, type, id, season, episode]);

  // Spinner again whenever the source changes
  useEffect(() => { setLoading(true); }, [playerUrl]);

  const go = (ep) => navigation.setParams({ season, episode: Math.max(1, ep) });

  // Only your page + vidly.pro (inside its iframe); trailer mode allows YouTube embed
  const allowNavigation = useCallback(
    (req) => {
      const url = req.url || '';
      if (mode === 'trailer') return url.startsWith('https://www.youtube.com/embed/') || url === 'about:blank';
      return ALLOWED.some((u) => url.startsWith(u));
    },
    [mode]
  );

  const Chip = ({ label, active, onPress }) => (
    <Pressable
      onPress={onPress}
      style={{
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: active ? C.pink : C.card,
      }}
    >
      <Text style={{ color: active ? '#fff' : C.muted, fontWeight: '700', fontSize: 13 }}>{label}</Text>
    </Pressable>
  );

  const hasSource = !!playerUrl;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: 12, gap: 10 }}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10}>
          <Ionicons name="chevron-back" size={26} color="#fff" />
        </Pressable>
        <Text style={{ color: C.text, fontWeight: '800', fontSize: 16, flex: 1 }} numberOfLines={1}>
          {title}{type === 'tv' ? `  ·  S${season} E${episode}` : type === 'anime' ? `  ·  E${episode}` : ''}
        </Text>
      </View>

      {/* Player */}
      <View style={{ aspectRatio: 16 / 9, backgroundColor: '#000' }}>
        {hasSource ? (
          <WebView
            key={playerUrl}
            source={{ uri: playerUrl }}
            style={{ flex: 1, backgroundColor: '#000' }}
            javaScriptEnabled
            domStorageEnabled
            allowsInlineMediaPlayback
            allowsFullscreenVideo
            mediaPlaybackRequiresUserAction={false}
            setSupportMultipleWindows={false}
            onShouldStartLoadWithRequest={allowNavigation}
            onLoadEnd={() => setLoading(false)}
          />
        ) : mode === 'trailer' && trailerKey === undefined ? null : (
          <Text style={{ color: C.muted, textAlign: 'center', margin: 40 }}>
            No video available for this title yet.
          </Text>
        )}

        {loading && hasSource && (
          <View
            pointerEvents="none"
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}
          >
            <ActivityIndicator size="large" color="white" />
          </View>
        )}
      </View>

      {/* Source toggle */}
      {type !== 'anime' && (
        <View style={{ paddingTop: 14 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
            <Chip label="Watch" active={mode === 'player'} onPress={() => setMode('player')} />
            <Chip label="Trailer" active={mode === 'trailer'} onPress={() => setMode('trailer')} />
          </ScrollView>
        </View>
      )}

      {/* Episode controls */}
      {isSeries && (
        <View style={{ flexDirection: 'row', gap: 10, padding: 16 }}>
          <Pressable
            disabled={episode <= 1}
            onPress={() => go(episode - 1)}
            style={[s.btn, s.btnGhost, { flex: 1, opacity: episode <= 1 ? 0.4 : 1 }]}
          >
            <Text style={[s.btnTxt, { color: '#fff' }]}>Previous</Text>
          </Pressable>
          <Pressable onPress={() => go(episode + 1)} style={[s.btn, { flex: 1 }]}>
            <Text style={s.btnTxt}>Next episode</Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}