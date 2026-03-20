import { View, Text, TouchableOpacity, Image } from 'react-native';
import { useColors } from '@/hooks/use-colors';

interface PremiumCardProps {
  title: string;
  subtitle?: string;
  image?: string;
  icon?: string;
  onPress?: () => void;
  variant?: 'ebook' | 'journey' | 'exclusive';
  rating?: number;
}

export function PremiumCard({
  title,
  subtitle,
  image,
  icon,
  onPress,
  variant = 'ebook',
  rating,
}: PremiumCardProps) {
  const colors = useColors();

  return (
    <TouchableOpacity
      onPress={onPress}
      className="rounded-lg overflow-hidden"
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.primary,
        borderWidth: 1,
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
      }}
      activeOpacity={0.8}
    >
      {/* Image/Icon Area */}
      <View
        className="w-full h-32 items-center justify-center"
        style={{ backgroundColor: colors.primary }}
      >
        {image ? (
          <Image
            source={{ uri: image }}
            className="w-full h-full"
            resizeMode="cover"
          />
        ) : (
          <Text className="text-5xl">{icon || '📚'}</Text>
        )}
      </View>

      {/* Content Area */}
      <View className="p-4 gap-2">
        <Text
          className="text-sm font-semibold text-foreground"
          numberOfLines={2}
        >
          {title}
        </Text>

        {subtitle && (
          <Text
            className="text-xs text-muted font-light"
            numberOfLines={1}
          >
            {subtitle}
          </Text>
        )}

        {rating && (
          <View className="flex-row items-center gap-1 mt-1">
            <Text className="text-xs">⭐</Text>
            <Text className="text-xs text-muted font-light">{rating}/5</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}
