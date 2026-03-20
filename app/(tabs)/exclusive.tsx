import { ScrollView, View, Text, TouchableOpacity, FlatList } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useTranslate } from '@/hooks/use-translation';
import { useColors } from '@/hooks/use-colors';
import { LanguageSelectorButton } from '@/components/language-selector-button';
import { PremiumCard } from '@/components/premium-card';

const exclusiveContent = [
  {
    id: '1',
    title: 'Rituais Financeiros',
    subtitle: 'Práticas transformadoras',
    icon: '✨',
    type: 'Ritual',
  },
  {
    id: '2',
    title: 'Exercícios Práticos',
    subtitle: 'Workbooks interativos',
    icon: '📝',
    type: 'Exercício',
  },
  {
    id: '3',
    title: 'Meditações Guiadas',
    subtitle: 'Áudio premium',
    icon: '🎧',
    type: 'Áudio',
  },
  {
    id: '4',
    title: 'PDFs Complementares',
    subtitle: 'Materiais extras',
    icon: '📄',
    type: 'PDF',
  },
];

export default function ExclusiveScreen() {
  const { t } = useTranslate();
  const colors = useColors();

  return (
    <ScreenContainer className="bg-background p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header Premium */}
        <View className="bg-surface px-6 pt-8 pb-8 border-b border-border flex-row items-center justify-between">
          <View className="flex-1">
            <Text className="text-xs text-primary font-semibold tracking-widest mb-2">
              {t('exclusive.title', 'CONTEÚDOS PREMIUM')}
            </Text>
            <Text className="text-3xl font-bold text-foreground">
              {t('exclusive.subtitle', 'Exclusivos do Cofre')}
            </Text>
          </View>
          <LanguageSelectorButton />
        </View>

        {/* Hero Section */}
        <View className="px-6 py-8 bg-surface mx-6 mt-8 rounded-lg border border-border">
          <View className="flex-row items-center gap-4 mb-4">
            <Text className="text-5xl">💎</Text>
            <View className="flex-1">
              <Text className="text-sm text-primary font-semibold tracking-widest">
                ACESSO EXCLUSIVO
              </Text>
              <Text className="text-lg font-bold text-foreground mt-1">
                Conteúdos Premium
              </Text>
            </View>
          </View>
          <Text className="text-sm text-muted font-light leading-relaxed mb-4">
            Materiais extras, exercícios práticos, rituais financeiros e meditações guiadas para aprofundar sua transformação.
          </Text>
          <TouchableOpacity
            className="rounded-full py-3 items-center justify-center"
            style={{ backgroundColor: colors.primary }}
          >
            <Text className="text-sm font-semibold text-background tracking-widest">
              EXPLORAR AGORA
            </Text>
          </TouchableOpacity>
        </View>

        {/* Content Grid */}
        <View className="px-6 py-8">
          <Text className="text-lg font-bold text-foreground mb-6">
            {t('exclusive.types', 'Tipos de Conteúdo')}
          </Text>
          
          <FlatList
            data={exclusiveContent}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            numColumns={2}
            columnWrapperStyle={{ gap: 12, marginBottom: 12 }}
            renderItem={({ item }) => (
              <View style={{ flex: 1 }}>
                <PremiumCard
                  title={item.title}
                  subtitle={item.subtitle}
                  icon={item.icon}
                  onPress={() => {}}
                />
              </View>
            )}
          />
        </View>

        {/* Featured Exclusive */}
        <View className="px-6 py-8">
          <Text className="text-lg font-bold text-foreground mb-6">
            {t('exclusive.featured', 'Destaque Exclusivo')}
          </Text>
          
          <TouchableOpacity
            className="rounded-lg p-6 border border-border overflow-hidden"
            style={{ backgroundColor: colors.surface }}
            activeOpacity={0.8}
          >
            <View className="flex-row items-start gap-4">
              <View className="w-20 h-20 rounded-lg items-center justify-center" style={{ backgroundColor: colors.primary }}>
                <Text className="text-4xl">🧘</Text>
              </View>
              <View className="flex-1">
                <Text className="text-xs text-primary font-semibold tracking-widest mb-1">
                  NOVO
                </Text>
                <Text className="text-base font-bold text-foreground mb-1">
                  Meditação Abundância
                </Text>
                <Text className="text-xs text-muted font-light">
                  20 min • Áudio Premium
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Bottom Spacing */}
        <View className="h-20" />
      </ScrollView>
    </ScreenContainer>
  );
}
