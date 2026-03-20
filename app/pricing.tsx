import React, { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { PricingCard } from '@/components/pricing-card';
import { useColors } from '@/hooks/use-colors';
import { useTranslation } from '@/hooks/use-translation';

export default function PricingScreen() {
  const router = useRouter();
  const colors = useColors();
  const { t } = useTranslation();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const monthlyFeatures = [
    'Acesso a todos os e-books',
    'Atualizações mensais',
    'Suporte por email',
    'Comunidade exclusiva',
    'Cancelamento a qualquer momento',
  ];

  const lifetimeFeatures = [
    'Acesso vitalício a todos os e-books',
    'Todas as atualizações futuras',
    'Suporte prioritário',
    'Comunidade exclusiva',
    'Certificados de conclusão',
    'Acesso antecipado a novos conteúdos',
  ];

  const handleMonthlyPurchase = () => {
    setSelectedPlan('monthly');
    // Redirect to payment
    router.push('/checkout?plan=monthly');
  };

  const handleLifetimePurchase = () => {
    setSelectedPlan('lifetime');
    // Redirect to payment
    router.push('/checkout?plan=lifetime');
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingVertical: 24 }}>
        {/* Header */}
        <View style={{ paddingHorizontal: 16, marginBottom: 32 }}>
          <Text
            style={{
              fontSize: 28,
              fontWeight: '700',
              color: colors.foreground,
              marginBottom: 8,
            }}
          >
            Escolha seu Plano
          </Text>
          <Text
            style={{
              fontSize: 14,
              color: colors.muted,
              lineHeight: 20,
            }}
          >
            Acesse toda a biblioteca de e-books e transforme sua vida financeira
          </Text>
        </View>

        {/* Pricing Cards */}
        <View style={{ paddingHorizontal: 16 }}>
          {/* Monthly Plan */}
          <PricingCard
            title="Mensal"
            price={2990}
            description="Perfeito para explorar"
            features={monthlyFeatures}
            isPopular={false}
            onPress={handleMonthlyPurchase}
            buttonText="Assinar Agora"
          />

          {/* Lifetime Plan */}
          <PricingCard
            title="Vitalício"
            price={39700}
            description="Melhor valor a longo prazo"
            features={lifetimeFeatures}
            isPopular={true}
            onPress={handleLifetimePurchase}
            buttonText="Comprar Vitalício"
          />
        </View>

        {/* Individual Purchases Info */}
        <View
          style={{
            marginTop: 32,
            marginHorizontal: 16,
            padding: 16,
            backgroundColor: colors.surface,
            borderRadius: 12,
            borderLeftWidth: 4,
            borderLeftColor: colors.primary,
          }}
        >
          <Text
            style={{
              fontSize: 14,
              fontWeight: '600',
              color: colors.foreground,
              marginBottom: 8,
            }}
          >
            Prefere comprar individual?
          </Text>
          <Text
            style={{
              fontSize: 13,
              color: colors.muted,
              lineHeight: 18,
            }}
          >
            Você também pode comprar e-books individuais na biblioteca. Alguns e-books são gratuitos!
          </Text>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/vault')}
            style={{
              marginTop: 12,
            }}
          >
            <Text
              style={{
                color: colors.primary,
                fontSize: 13,
                fontWeight: '600',
              }}
            >
              Ir para a Biblioteca →
            </Text>
          </TouchableOpacity>
        </View>

        {/* FAQ */}
        <View
          style={{
            marginTop: 32,
            marginHorizontal: 16,
            paddingBottom: 24,
          }}
        >
          <Text
            style={{
              fontSize: 16,
              fontWeight: '700',
              color: colors.foreground,
              marginBottom: 16,
            }}
          >
            Perguntas Frequentes
          </Text>

          <View style={{ marginBottom: 16 }}>
            <Text
              style={{
                fontSize: 13,
                fontWeight: '600',
                color: colors.foreground,
                marginBottom: 6,
              }}
            >
              Posso cancelar minha assinatura?
            </Text>
            <Text
              style={{
                fontSize: 12,
                color: colors.muted,
                lineHeight: 18,
              }}
            >
              Sim! Você pode cancelar sua assinatura mensal a qualquer momento sem penalidades.
            </Text>
          </View>

          <View style={{ marginBottom: 16 }}>
            <Text
              style={{
                fontSize: 13,
                fontWeight: '600',
                color: colors.foreground,
                marginBottom: 6,
              }}
            >
              Qual é a diferença entre os planos?
            </Text>
            <Text
              style={{
                fontSize: 12,
                color: colors.muted,
                lineHeight: 18,
              }}
            >
              O plano mensal oferece acesso a todos os e-books com renovação automática. O vitalício oferece acesso permanente com todas as atualizações futuras.
            </Text>
          </View>

          <View>
            <Text
              style={{
                fontSize: 13,
                fontWeight: '600',
                color: colors.foreground,
                marginBottom: 6,
              }}
            >
              Há garantia de satisfação?
            </Text>
            <Text
              style={{
                fontSize: 12,
                color: colors.muted,
                lineHeight: 18,
              }}
            >
              Sim! Se não estiver satisfeito nos primeiros 7 dias, oferecemos reembolso total.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
