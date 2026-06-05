import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Share,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { colors } from '../constants/colors';
import { AppScreenParams, OutfitPiece } from '../types/outfit';

type Nav = StackNavigationProp<AppScreenParams, 'Results'>;
type Route = RouteProp<AppScreenParams, 'Results'>;

function PieceCard({ piece }: { piece: OutfitPiece }) {
  const [liked, setLiked] = useState(false);
  return (
    <View style={styles.card}>
      <View style={[styles.cardImg, { backgroundColor: piece.bgColor || '#f5f5f5' }]}>
        <Text style={{ fontSize: 40 }}>{piece.emoji}</Text>
        <View style={styles.cardBadge}>
          <Text style={styles.cardBadgeText}>{piece.type}</Text>
        </View>
        <TouchableOpacity
          style={[styles.heartBtn, liked && styles.heartBtnLiked]}
          onPress={() => setLiked((l) => !l)}
        >
          <Text style={{ fontSize: 14 }}>{liked ? '❤️' : '🤍'}</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.cardBrand}>{piece.brand}</Text>
        <Text style={styles.cardName} numberOfLines={2}>
          {piece.name}
        </Text>
        <Text style={styles.cardPrice}>{piece.priceRange}</Text>
        <Text style={styles.cardWhy} numberOfLines={2}>
          {piece.whyItWorks}
        </Text>
        <TouchableOpacity style={styles.shopBtn}>
          <Text style={styles.shopBtnText}>Shop Now →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export function ResultsScreen() {
  const nav = useNavigation<Nav>();
  const { params } = useRoute<Route>();
  const { result } = params;

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out my drip.ai outfit! 🔥\n\n${result.stylistNote}`,
      });
    } catch {}
  };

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
        {/* Stylist note */}
        <View style={styles.stylistCard}>
          <View style={styles.stylistHeader}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>D</Text>
            </View>
            <Text style={styles.avatarLabel}>DRIP AI STYLIST</Text>
          </View>
          <Text style={styles.stylistText}>{result.stylistNote}</Text>
        </View>

        {/* Results header */}
        <View style={styles.resultsHeader}>
          <Text style={styles.resultsTitle}>The Fit 🔥</Text>
          <Text style={styles.resultsCount}>{result.pieces.length} pieces</Text>
        </View>

        {/* Grid */}
        <View style={styles.grid}>
          {result.pieces.map((piece, i) => (
            <PieceCard key={i} piece={piece} />
          ))}
        </View>

        {/* Actions */}
        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.actionBtn}>
            <Text style={styles.actionBtnText}>🤍 Save</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={handleShare}>
            <Text style={styles.actionBtnText}>↗ Share</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => nav.navigate('Home')}
          >
            <Text style={styles.actionBtnText}>↩ New Fit</Text>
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
  scroll: { padding: 24, paddingBottom: 48 },
  stylistCard: {
    backgroundColor: colors.dark,
    borderRadius: 16,
    padding: 18,
    marginBottom: 20,
  },
  stylistHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.pink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#fff',
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 14,
  },
  avatarLabel: {
    color: '#F4C0D1',
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 11,
    letterSpacing: 0.8,
  },
  stylistText: {
    color: '#ddd',
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    lineHeight: 20,
  },
  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  resultsTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 20,
    color: colors.dark,
  },
  resultsCount: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: colors.textLight,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 20 },
  card: {
    width: '47.5%',
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  cardImg: {
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  cardBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: colors.dark,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  cardBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontFamily: 'DMSans_600SemiBold',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  heartBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#fff',
    borderRadius: 14,
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartBtnLiked: { backgroundColor: colors.pinkLight },
  cardBody: { padding: 12 },
  cardBrand: {
    color: colors.pink,
    fontSize: 10,
    fontFamily: 'DMSans_600SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 3,
  },
  cardName: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 13,
    color: colors.dark,
    lineHeight: 17,
    marginBottom: 4,
  },
  cardPrice: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 14,
    color: colors.dark,
    marginBottom: 4,
  },
  cardWhy: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 11,
    color: colors.textLight,
    lineHeight: 16,
    marginBottom: 8,
  },
  shopBtn: {
    backgroundColor: colors.dark,
    borderRadius: 8,
    padding: 7,
    alignItems: 'center',
  },
  shopBtnText: {
    color: '#fff',
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 12,
    letterSpacing: 0.3,
  },
  actionsRow: { flexDirection: 'row', gap: 8 },
  actionBtn: {
    flex: 1,
    padding: 11,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  actionBtnText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 13,
    color: colors.textDark,
  },
});
