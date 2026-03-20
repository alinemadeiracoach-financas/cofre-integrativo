import { ScrollView, View, Text, TouchableOpacity, FlatList } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useTranslate } from '@/hooks/use-translation';
import { useColors } from '@/hooks/use-colors';
import { LanguageSelectorButton } from '@/components/language-selector-button';
import { PremiumCard } from '@/components/premium-card';

const categories = [
  { id: '1', name: 'Dívidas', icon: '💳', color: '#8B1E2D' },
  { id: '2', name: 'Organização Financeira', icon: '📊', color: '#C6A756' },
  { id: '3', name: 'Mentalidade', icon: '🧠', color: '#D9A5A5' },
  { id: '4', name: 'Prosperidade', icon: '✨', color: '#22C55E' },
  { id: '5', name: 'Negócios', icon: '👑', color: '#F59E0B' },
];

const mockBooks = [
  { id: '1', title: 'Dívidas Zero', subtitle: 'Guia Prático', icon: '📚', rating: 4.8 },
  { id: '2', title: 'Mentalidade Abundante', subtitle: 'Transformação', icon: '✨', rating: 4.9 },
  { id: '3', title: 'Investimentos', subtitle: 'Mulheres', icon: '💎', rating: 4.7 },
];

export default function VaultScreen() {
  const { t } = useTranslate();
  const colors = useColors();

  return (
    <ScreenContainer className="bg-background p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header Premium */}
        <View className="bg-surface px-6 pt-8 pb-8 border-b border-border flex-row items-center justify-between">
          <View className="flex-1">
            <Text className="text-xs text-primary font-semibold tracking-widest mb-2">
              {t('vault.title', 'ABRIR O COFRE')}
            </Text>
            <Text className="text-3xl font-bold text-foreground">
              {t('vault.subtitle', 'Biblioteca de E-books')}
            </Text>
          </View>
          <LanguageSelectorButton />
        </View>

        {/* Categories */}
        <View className="px-6 py-8">
          <Text className="text-lg font-bold text-foreground mb-6">
            {t('vault.categories', 'Categorias')}
          </Text>
          
          <View className="gap-3">
            {categories.map((category) => (
              <TouchableOpacity
                key={category.id}
                className="flex-row items-center p-4 rounded-lg border border-border"
                style={{ backgroundColor: colors.surface }}
                activeOpacity={0.8}
              >
                <View
                  className="w-12 h-12 rounded-lg items-center justify-center mr-4"
                  style={{ backgroundColor: category.color }}
                >
                  <Text className="text-2xl">{category.icon}</Text>
                </View>
                <View className="flex-1">
                  <Text className="text-base font-semibold text-foreground">
                    {category.name}
                  </Text>
                  <Text className="text-xs text-muted font-light mt-1">
                    12 e-books
                  </Text>
                </View>
                <Text className="text-lg text-muted">→</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Featured Books */}
        <View className="px-6 py-8">
          <Text className="text-lg font-bold text-foreground mb-6">
            {t('vault.featured', 'Destaques do Cofre')}
          </Text>
          
          <FlatList
            data={mockBooks}
            keyExtractor={(item) => item.id}
            horizontal
            scrollEnabled
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 12 }}
            renderItem={({ item }) => (
              <View style={{ width: 160 }}>
                <PremiumCard
                  title={item.title}
                  subtitle={item.subtitle}
                  icon={item.icon}
                  rating={item.rating}
                />
              </View>
            )}
          />
        </View>

        {/* Bottom Spacing */}
        <View className="h-20" />
      </ScrollView>
    </ScreenContainer>
  );
}
