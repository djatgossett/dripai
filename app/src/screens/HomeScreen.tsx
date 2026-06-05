import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { colors } from '../constants/colors';
import { buildOutfit } from '../api/outfit';
import { Vibe, Occasion, AppScreenParams } from '../types/outfit';

type Nav = StackNavigationProp<AppScreenParams, 'Home'>;

const VIBES: { label: string; value: Vibe; emoji: string }[] = [
  { label: 'Baddie', value: 'Baddie', emoji: '🔥' },
  { label: 'Y2K', value: 'Y2K', emoji: '✨' },
  { label: 'Old Money', value: 'Old Money', emoji: '💎' },
  { label: 'Streetwear', value: 'Streetwear', emoji: '🖤' },
  { label: 'Soft Girl', value: 'Soft Girl', emoji: '🎀' },
  { label: 'Boho', value: 'Boho', emoji: '🌸' },
];

const OCCASIONS: { label: string; value: Occasion; emoji: string }[] = [
  { label: 'Going Out', value: 'Going Out', emoji: '🍾' },
  { label: 'Brunch', value: 'Brunch', emoji: '🥂' },
  { label: 'Date Night', value: 'Date Night', emoji: '🌙' },
  { label: 'Everyday Slay', value: 'Everyday Slay', emoji: '💅' },
];

export function HomeScreen() {
  const nav = useNavigation<Nav>();
  const [imageBase64, setImageBase64] = useState<string | undefined>();
  const [imageUri, setImageUri] = useState<string | undefined>();
  const [mediaType, setMediaType] = useState('image/jpeg');
  const [vibe, setVibe] = useState<Vibe>('Baddie');
  const [occasion, setOccasion] = useState<Occasion>('Going Out');
  const [loading, setLoading] = useState(false);

  const pickImage = useCallback(async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission needed',
        'Allow photo access to upload your piece 📸'
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      base64: true,
      quality: 0.8,
      allowsEditing: true,
      aspect: [4, 5],
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setImageUri(asset.uri);
      setImageBase64(asset.base64 ?? undefined);
      const ext = asset.uri.split('.').pop()?.toLowerCase();
      setMediaType(ext === 'png' ? 'image/png' : 'image/jpeg');
    }
  }, []);

  const generate = useCallback(
    async (demo = false, demoVibe?: Vibe) => {
      if (!demo && !imageBase64) {
        Alert.alert('Upload a photo first, sis! 📸');
        return;
      }
      setLoading(true);
      const activeVibe = demoVibe ?? vibe;
      try {
        const result = await buildOutfit({
          imageBase64,
          mediaType,
          vibe: activeVibe,
          occasion,
          demo,
        });
        nav.navigate('Results', { result, vibe: activeVibe, occasion });
      } catch (e: any) {
        Alert.alert('Oops!', e.message ?? 'Something went wrong. Try again! 💔');
      } finally {
        setLoading(false);
      }
    },
    [imageBase64, mediaType, vibe, occasion, nav]
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>
          drip<Text style={styles.logoDot}>.</Text>ai
        </Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>✦ BETA</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* Hero */}
        <View style={styles.hero}>
          <Text style={styles.heroTag}>✦ AI Stylist</Text>
          <Text style={styles.heroTitle}>
            Drop your piece.{'\n'}We build the fit.
          </Text>
          <Text style={styles.heroSub}>
            Upload any clothing item and our AI stylist builds you a full outfit
            — your vibe, your era, your aesthetic.
          </Text>
        </View>

        {/* Upload / Preview */}
        {imageUri ? (
          <View style={styles.previewWrap}>
            <Image source={{ uri: imageUri }} style={styles.previewImg} />
            <View style={styles.previewLabel}>
              <Text style={styles.previewLabelText}>YOUR PIECE</Text>
            </View>
            <TouchableOpacity
              style={styles.previewReset}
              onPress={() => {
                setImageUri(undefined);
                setImageBase64(undefined);
              }}
            >
              <Text style={styles.previewResetText}>✕</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.uploadZone}
            onPress={pickImage}
            activeOpacity={0.8}
          >
            <View style={styles.uploadIcon}>
              <Text style={{ fontSize: 24 }}>📸</Text>
            </View>
            <Text style={styles.uploadTitle}>Upload your piece</Text>
            <Text style={styles.uploadSub}>
              Tap to upload a photo of any clothing item
            </Text>
          </TouchableOpacity>
        )}

        {/* Demo chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {VIBES.map((v) => (
            <TouchableOpacity
              key={v.value}
              style={styles.demoChip}
              onPress={() => {
                setVibe(v.value);
                generate(true, v.value);
              }}
              disabled={loading}
            >
              <Text style={styles.demoChipText}>
                {v.emoji} {v.label} Era
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Vibe selector */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>YOUR VIBE</Text>
          <View style={styles.vibesRow}>
            {VIBES.map((v) => (
              <TouchableOpacity
                key={v.value}
                style={[styles.vibeBtn, vibe === v.value && styles.vibeBtnActive]}
                onPress={() => setVibe(v.value)}
              >
                <Text
                  style={[
                    styles.vibeBtnText,
                    vibe === v.value && styles.vibeBtnTextActive,
                  ]}
                >
                  {v.emoji} {v.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Occasion selector */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>OCCASION</Text>
          <View style={styles.occasionsGrid}>
            {OCCASIONS.map((o) => (
              <TouchableOpacity
                key={o.value}
                style={[
                  styles.occBtn,
                  occasion === o.value && styles.occBtnActive,
                ]}
                onPress={() => setOccasion(o.value)}
              >
                <Text style={styles.occEmoji}>{o.emoji}</Text>
                <Text
                  style={[
                    styles.occBtnText,
                    occasion === o.value && styles.occBtnTextActive,
                  ]}
                >
                  {o.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* CTA */}
        <View style={styles.ctaWrap}>
          <TouchableOpacity
            style={[styles.ctaBtn, loading && styles.ctaBtnDisabled]}
            onPress={() => generate(false)}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator color="#fff" />
                <Text style={[styles.ctaBtnText, { marginLeft: 10 }]}>
                  Building your fit…
                </Text>
              </View>
            ) : (
              <Text style={styles.ctaBtnText}>Build My Fit ✦</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  header: {
    backgroundColor: colors.dark,
    paddingTop: Platform.OS === 'ios' ? 56 : 40,
    paddingBottom: 16,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: {
    fontFamily: 'PlayfairDisplay_900Black',
    fontSize: 26,
    color: '#fff',
    letterSpacing: -0.5,
  },
  logoDot: { color: colors.pink },
  badge: {
    backgroundColor: colors.pink,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontFamily: 'DMSans_600SemiBold',
    letterSpacing: 0.5,
  },
  scroll: { paddingBottom: 48 },
  hero: {
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 24,
    alignItems: 'center',
  },
  heroTag: {
    color: colors.pink,
    fontSize: 11,
    fontFamily: 'DMSans_600SemiBold',
    letterSpacing: 1.5,
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  heroTitle: {
    fontFamily: 'PlayfairDisplay_900Black',
    fontSize: 32,
    color: colors.dark,
    textAlign: 'center',
    lineHeight: 40,
    marginBottom: 10,
  },
  heroSub: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    color: colors.textMid,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 300,
  },
  uploadZone: {
    marginHorizontal: 24,
    borderWidth: 2,
    borderColor: '#F4C0D1',
    borderStyle: 'dashed',
    borderRadius: 20,
    paddingVertical: 36,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
    marginBottom: 20,
  },
  uploadIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.pinkLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  uploadTitle: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 15,
    color: colors.dark,
    marginBottom: 6,
  },
  uploadSub: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: colors.textLight,
  },
  previewWrap: {
    marginHorizontal: 24,
    marginBottom: 20,
    borderRadius: 20,
    overflow: 'hidden',
  },
  previewImg: { width: '100%', height: 260, borderRadius: 20 },
  previewLabel: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  previewLabelText: {
    color: '#fff',
    fontSize: 11,
    fontFamily: 'DMSans_600SemiBold',
    letterSpacing: 0.5,
  },
  previewReset: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#fff',
    borderRadius: 15,
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewResetText: { fontSize: 14, color: colors.dark },
  chipsRow: {
    paddingHorizontal: 24,
    paddingBottom: 20,
    gap: 6,
    flexDirection: 'row',
  },
  demoChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 20,
  },
  demoChipText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 12,
    color: colors.textMid,
  },
  section: { paddingHorizontal: 24, marginBottom: 20 },
  sectionLabel: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 11,
    letterSpacing: 1.2,
    color: colors.textMid,
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  vibesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  vibeBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 30,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: '#fff',
  },
  vibeBtnActive: { backgroundColor: colors.dark, borderColor: colors.dark },
  vibeBtnText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    color: colors.textMid,
  },
  vibeBtnTextActive: { color: '#fff' },
  occasionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  occBtn: {
    width: '47%',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: '#fff',
  },
  occBtnActive: {
    borderColor: colors.pink,
    backgroundColor: colors.pinkLight,
  },
  occEmoji: { fontSize: 18, marginBottom: 4 },
  occBtnText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    color: colors.textMid,
  },
  occBtnTextActive: { color: colors.pink },
  ctaWrap: { paddingHorizontal: 24, paddingTop: 4 },
  ctaBtn: {
    backgroundColor: colors.dark,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  ctaBtnDisabled: { backgroundColor: '#aaa' },
  ctaBtnText: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 18,
    color: '#fff',
    letterSpacing: -0.3,
  },
  loadingRow: { flexDirection: 'row', alignItems: 'center' },
});
