import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { useColors } from '@/hooks/use-colors';

interface EbookCardWithPriceProps {
  title: string;
  author?: string;
  price: number; // in cents
  isFree?: boolean;
  image?: string;
  onPress?: () => void;
  onBuyPress?: () => void;
}

export function EbookCardWithPrice({
  title,
  author,
  price,
  isFree = false,
  image,
  onPress,
  onBuyPress,
}: EbookCardWithPriceProps) {
  const colors = useColors();
  const formattedPrice = (price / 100).toFixed(2).replace('.', ',');

  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        backgroundColor: colors.surface,
        borderRadius: 12,
        overflow: 'hidden',
        marginBottom: 16,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      {/* Image */}
      {image && (
        <Image
          source={{ uri: image }}
          style={{
            width: '100%',
            height: 200,
            backgroundColor: colors.border,
          }}
        />
      )}

      {/* Content */}
      <View style={{ padding: 16 }}>
        {/* Title */}
        <Text
          style={{
            fontSize: 16,
            fontWeight: '600',
            color: colors.foreground,
            marginBottom: 4,
          }}
          numberOfLines={2}
        >
          {title}
        </Text>

        {/* Author */}
        {author && (
          <Text
            style={{
              fontSize: 12,
              color: colors.muted,
              marginBottom: 12,
            }}
          >
            {author}
          </Text>
        )}

        {/* Price and Button */}
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          {/* Price */}
          <View>
            {isFree ? (
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: '700',
                  color: colors.primary,
                }}
              >
                GRATUITO
              </Text>
            ) : (
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: '700',
                  color: colors.primary,
                }}
              >
                R$ {formattedPrice}
              </Text>
            )}
          </View>

          {/* Buy Button */}
          <TouchableOpacity
            onPress={onBuyPress}
            style={{
              backgroundColor: colors.primary,
              paddingHorizontal: 16,
              paddingVertical: 8,
              borderRadius: 8,
            }}
          >
            <Text
              style={{
                color: colors.background,
                fontSize: 12,
                fontWeight: '600',
              }}
            >
              {isFree ? 'Ler' : 'Comprar'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}
