import { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { useTranslate } from '@/hooks/use-translation';
import { PremiumFadeIn } from '@/components/premium-animations';

const { width } = Dimensions.get('window');

const onboardingSlides = [
  {
    id: 1,
    icon: '🔐',
    title: 'Bem-vinda ao Cofre',
    subtitle: 'Seu espaço exclusivo de transformação financeira',
    description: 'Um ambiente seguro, profundo e sofisticado para sua jornada de independência financeira.',
    color: '#C6A756',
  },
  {
    id: 2,
    icon: '📚',
    title: 'Biblioteca Premium',
    subtitle: 'E-books selecionados com cuidado',
    description: 'Conteúdos sobre dívidas, mentalidade, prosperidade e negócios para mulheres.',
    color: '#D9A5A5',
  },
  {
    id: 3,
    icon: '🌿',
    title: 'Jornadas Guiadas',
    subtitle: 'Trilhas de transformação',
    description: 'Siga trilhas estruturadas: Dívidas Zero, Reorganização Financeira, Expansão.',
    color: '#22C55E',
  },
  {
    id: 4,
    icon: '✨',
    title: 'Comece Sua Jornada',
    subtitle: 'Pronta para transformar?',
    description: 'Explore nossa biblioteca, escolha uma jornada e comece sua transformação hoje.',
    color: '#F59E0B',
  },
];

export default function OnboardingScreen() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const router = useRouter();
  const colors = useColors();
  const { t } = useTranslate();

  const slide = onboardingSlides[currentSlide];
  const isLastSlide = currentSlide === onboardingSlides.length - 1;

  const handleNext = () => {
    if (isLastSlide) {
      router.replace('/(tabs)');
    } else {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const handleSkip = () => {
    router.replace('/(tabs)');
  };

  return (
    <ScreenContainer className="bg-background p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} scrollEnabled={false}>
        <View className="flex-1 justify-between px-6 py-12">
          {/* Skip Button */}
          <View className="flex-row justify-end mb-8">
            <TouchableOpacity onPress={handleSkip}>
              <Text className="text-xs text-muted font-light tracking-widest">
                {t('onboarding.skip', 'PULAR')}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Content */}
          <PremiumFadeIn>
            <View className="flex-1 justify-center gap-8 mb-12">
              {/* Icon */}
              <View className="items-center">
                <View
                  className="w-24 h-24 rounded-full items-center justify-center"
                  style={{ backgroundColor: slide.color }}
                >
                  <Text className="text-6xl">{slide.icon}</Text>
                </View>
              </View>

              {/* Title */}
              <View className="gap-4 items-center">
                <Text className="text-4xl font-bold text-foreground text-center leading-tight">
                  {slide.title}
                </Text>
                <Text className="text-sm text-primary font-semibold tracking-widest text-center">
                  {slide.subtitle}
                </Text>
              </View>

              {/* Description */}
              <Text className="text-base text-muted text-center font-light leading-relaxed">
                {slide.description}
              </Text>
            </View>
          </PremiumFadeIn>

          {/* Indicators */}
          <View className="flex-row items-center justify-center gap-2 mb-8">
            {onboardingSlides.map((_, index) => (
              <View
                key={index}
                className="rounded-full"
                style={{
                  width: index === currentSlide ? 24 : 8,
                  height: 4,
                  backgroundColor:
                    index === currentSlide ? colors.primary : colors.border,
                }}
              />
            ))}
          </View>

          {/* CTA Buttons */}
          <View className="gap-3">
            <TouchableOpacity
              className="rounded-full py-4 items-center justify-center"
              style={{ backgroundColor: colors.primary }}
              onPress={handleNext}
            >
              <Text className="text-lg font-bold text-background tracking-widest">
                {isLastSlide ? t('onboarding.start', 'COMEÇAR') : t('onboarding.next', 'PRÓXIMO')}
              </Text>
            </TouchableOpacity>

            {!isLastSlide && (
              <TouchableOpacity
                className="rounded-full py-4 items-center justify-center border-2"
                style={{ borderColor: colors.primary }}
                onPress={handleSkip}
              >
                <Text className="text-lg font-semibold tracking-widest" style={{ color: colors.primary }}>
                  {t('onboarding.skipFull', 'PULAR ONBOARDING')}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
