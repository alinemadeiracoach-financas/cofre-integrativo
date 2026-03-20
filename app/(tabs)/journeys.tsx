import { ScrollView, View, Text, TouchableOpacity } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useTranslate } from '@/hooks/use-translation';
import { useColors } from '@/hooks/use-colors';
import { LanguageSelectorButton } from '@/components/language-selector-button';

const journeys = [
  {
    id: '1',
    title: 'Jornada Dívidas Zero',
    description: 'Elimine suas dívidas de forma estratégica e duradoura',
    duration: '8 semanas',
    modules: 12,
    progress: 45,
    icon: '🎯',
  },
  {
    id: '2',
    title: 'Reorganização Financeira',
    description: 'Estruture suas finanças pessoais com segurança',
    duration: '12 semanas',
    modules: 18,
    progress: 0,
    icon: '📊',
  },
  {
    id: '3',
    title: 'Expansão & Prosperidade',
    description: 'Abra caminhos para abundância e crescimento',
    duration: '16 semanas',
    modules: 24,
    progress: 0,
    icon: '🚀',
  },
];

export default function JourneysScreen() {
  const { t } = useTranslate();
  const colors = useColors();

  return (
    <ScreenContainer className="bg-background p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header Premium */}
        <View className="bg-surface px-6 pt-8 pb-8 border-b border-border flex-row items-center justify-between">
          <View className="flex-1">
            <Text className="text-xs text-primary font-semibold tracking-widest mb-2">
              {t('journeys.title', 'TRILHAS GUIADAS')}
            </Text>
            <Text className="text-3xl font-bold text-foreground">
              {t('journeys.subtitle', 'Jornadas de Transformação')}
            </Text>
          </View>
          <LanguageSelectorButton />
        </View>

        {/* Journeys List */}
        <View className="px-6 py-8 gap-6">
          {journeys.map((journey) => (
            <TouchableOpacity
              key={journey.id}
              className="rounded-lg p-6 border border-border"
              style={{ backgroundColor: colors.surface }}
              activeOpacity={0.8}
            >
              {/* Header */}
              <View className="flex-row items-start justify-between mb-4">
                <View className="flex-1 mr-4">
                  <View className="flex-row items-center gap-2 mb-2">
                    <Text className="text-3xl">{journey.icon}</Text>
                    <Text className="text-lg font-bold text-foreground flex-1">
                      {journey.title}
                    </Text>
                  </View>
                  <Text className="text-sm text-muted font-light">
                    {journey.description}
                  </Text>
                </View>
              </View>

              {/* Info */}
              <View className="flex-row gap-4 mb-4 py-4 border-t border-b border-border">
                <View className="flex-1">
                  <Text className="text-xs text-muted font-light">Duração</Text>
                  <Text className="text-sm font-semibold text-foreground mt-1">
                    {journey.duration}
                  </Text>
                </View>
                <View className="flex-1">
                  <Text className="text-xs text-muted font-light">Módulos</Text>
                  <Text className="text-sm font-semibold text-foreground mt-1">
                    {journey.modules} aulas
                  </Text>
                </View>
              </View>

              {/* Progress Bar */}
              {journey.progress > 0 && (
                <View className="mb-4">
                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="text-xs text-muted font-light">Progresso</Text>
                    <Text className="text-xs text-primary font-semibold">
                      {journey.progress}%
                    </Text>
                  </View>
                  <View
                    className="h-2 rounded-full overflow-hidden"
                    style={{ backgroundColor: colors.border }}
                  >
                    <View
                      className="h-full rounded-full"
                      style={{
                        backgroundColor: colors.primary,
                        width: `${journey.progress}%`,
                      }}
                    />
                  </View>
                </View>
              )}

              {/* CTA */}
              <TouchableOpacity
                className="rounded-full py-3 items-center justify-center"
                style={{ backgroundColor: colors.primary }}
              >
                <Text className="text-sm font-semibold text-background tracking-widest">
                  {journey.progress > 0 ? 'CONTINUAR' : 'INICIAR'}
                </Text>
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </View>

        {/* Bottom Spacing */}
        <View className="h-20" />
      </ScrollView>
    </ScreenContainer>
  );
}
