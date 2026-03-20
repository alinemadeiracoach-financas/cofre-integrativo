import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { useColors } from '@/hooks/use-colors';
import { useTranslate } from '@/hooks/use-translation';
import { PremiumCard } from './premium-card';

interface CarouselItem {
  id: string;
  title: string;
  subtitle?: string;
  image?: string;
  icon?: string;
  rating?: number;
}

interface CarouselSectionProps {
  title: string;
  subtitle?: string;
  items: CarouselItem[];
  onItemPress?: (item: CarouselItem) => void;
  onViewAll?: () => void;
}

export function CarouselSection({
  title,
  subtitle,
  items,
  onItemPress,
  onViewAll,
}: CarouselSectionProps) {
  const colors = useColors();
  const { t } = useTranslate();

  return (
    <View className="gap-4">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4">
        <View className="flex-1">
          <Text className="text-2xl font-bold text-foreground">{title}</Text>
          {subtitle && (
            <Text className="text-xs text-muted font-light mt-1">{subtitle}</Text>
          )}
        </View>
        {onViewAll && (
          <TouchableOpacity onPress={onViewAll}>
            <Text className="text-xs text-primary font-semibold tracking-widest">
              {t('common.viewAll', 'VER TUDO')}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Carousel */}
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        horizontal
        scrollEnabled
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
        renderItem={({ item }) => (
          <View style={{ width: 160 }}>
            <PremiumCard
              title={item.title}
              subtitle={item.subtitle}
              image={item.image}
              icon={item.icon}
              rating={item.rating}
              onPress={() => onItemPress?.(item)}
            />
          </View>
        )}
      />
    </View>
  );
}
