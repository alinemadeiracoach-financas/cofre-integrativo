import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useColors } from '@/hooks/use-colors';
import { useTranslation } from '@/hooks/use-translation';

interface PricingCardProps {
  title: string;
  price: number; // in cents (e.g., 2990 = R$ 29.90)
  description?: string;
  features?: string[];
  isPopular?: boolean;
  onPress?: () => void;
  buttonText?: string;
  currency?: string;
}

export function PricingCard({
  title,
  price,
  description,
  features = [],
  isPopular = false,
  onPress,
  buttonText = 'Escolher',
  currency = 'R$',
}: PricingCardProps) {
  const colors = useColors();
  const { t } = useTranslation();

  const formattedPrice = (price / 100).toFixed(2).replace('.', ',');

  return (
    <View
      style={{
        backgroundColor: isPopular ? colors.primary : colors.surface,
        borderRadius: 16,
        padding: 24,
        marginVertical: 12,
        borderWidth: isPopular ? 2 : 1,
        borderColor: isPopular ? colors.primary : colors.border,
        shadowColor: isPopular ? colors.primary : '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: isPopular ? 0.3 : 0.1,
        shadowRadius: 8,
        elevation: isPopular ? 8 : 2,
      }}
    >
      {isPopular && (
        <View
          style={{
            position: 'absolute',
            top: -12,
            right: 16,
            backgroundColor: colors.primary,
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 20,
          }}
        >
          <Text
            style={{
              color: colors.background,
              fontSize: 12,
              fontWeight: '600',
            }}
          >
            Mais Popular
          </Text>
        </View>
      )}

      {/* Title */}
      <Text
        style={{
          fontSize: 20,
          fontWeight: '700',
          color: isPopular ? colors.background : colors.foreground,
          marginBottom: 8,
        }}
      >
        {title}
      </Text>

      {/* Description */}
      {description && (
        <Text
          style={{
            fontSize: 13,
            color: isPopular ? colors.background : colors.muted,
            marginBottom: 16,
            lineHeight: 18,
          }}
        >
          {description}
        </Text>
      )}

      {/* Price */}
      <View style={{ marginBottom: 20 }}>
        <Text
          style={{
            fontSize: 32,
            fontWeight: '700',
            color: isPopular ? colors.background : colors.primary,
          }}
        >
          {currency} {formattedPrice}
        </Text>
        {title.includes('Mensal') && (
          <Text
            style={{
              fontSize: 13,
              color: isPopular ? colors.background : colors.muted,
              marginTop: 4,
            }}
          >
            por mês
          </Text>
        )}
      </View>

      {/* Features */}
      {features.length > 0 && (
        <View style={{ marginBottom: 20 }}>
          {features.map((feature, index) => (
            <View
              key={index}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: 12,
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  marginRight: 10,
                }}
              >
                ✓
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  color: isPopular ? colors.background : colors.foreground,
                  flex: 1,
                  lineHeight: 18,
                }}
              >
                {feature}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Button */}
      <TouchableOpacity
        onPress={onPress}
        style={{
          backgroundColor: isPopular ? colors.background : colors.primary,
          paddingVertical: 14,
          borderRadius: 10,
          alignItems: 'center',
        }}
      >
        <Text
          style={{
            color: isPopular ? colors.primary : colors.background,
            fontSize: 15,
            fontWeight: '600',
          }}
        >
          {buttonText}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
