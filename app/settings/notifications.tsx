import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
} from "react-native";

export default function NotificationSettingsScreen() {
  const router = useRouter();
  const colors = useColors();

  const [notifications, setNotifications] = useState({
    newEbooks: true,
    paymentConfirmation: true,
    abandonedCart: true,
    recommendations: true,
    promotions: true,
  });

  const handleToggle = (key: keyof typeof notifications) => {
    setNotifications((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-4">
          {/* Header */}
          <View className="flex-row items-center gap-3 mb-2">
            <TouchableOpacity onPress={() => router.back()}>
              <Text className="text-2xl">←</Text>
            </TouchableOpacity>
            <Text className="text-2xl font-bold text-foreground flex-1">
              Notificações
            </Text>
          </View>

          {/* Notification Settings */}
          <View className="gap-3">
            {/* New E-books */}
            <View className="bg-surface rounded-lg border border-border p-4 flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-base font-semibold text-foreground">
                  📚 Novos E-books
                </Text>
                <Text className="text-sm text-muted mt-1">
                  Receba alertas sobre novos e-books publicados
                </Text>
              </View>
              <Switch
                value={notifications.newEbooks}
                onValueChange={() => handleToggle("newEbooks")}
                trackColor={{ false: colors.border, true: colors.primary }}
              />
            </View>

            {/* Payment Confirmation */}
            <View className="bg-surface rounded-lg border border-border p-4 flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-base font-semibold text-foreground">
                  ✅ Confirmação de Pagamento
                </Text>
                <Text className="text-sm text-muted mt-1">
                  Receba confirmação quando seu pagamento for processado
                </Text>
              </View>
              <Switch
                value={notifications.paymentConfirmation}
                onValueChange={() => handleToggle("paymentConfirmation")}
                trackColor={{ false: colors.border, true: colors.primary }}
              />
            </View>

            {/* Abandoned Cart */}
            <View className="bg-surface rounded-lg border border-border p-4 flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-base font-semibold text-foreground">
                  🛒 Carrinho Abandonado
                </Text>
                <Text className="text-sm text-muted mt-1">
                  Receba lembretes sobre itens no seu carrinho
                </Text>
              </View>
              <Switch
                value={notifications.abandonedCart}
                onValueChange={() => handleToggle("abandonedCart")}
                trackColor={{ false: colors.border, true: colors.primary }}
              />
            </View>

            {/* Recommendations */}
            <View className="bg-surface rounded-lg border border-border p-4 flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-base font-semibold text-foreground">
                  ⭐ Recomendações
                </Text>
                <Text className="text-sm text-muted mt-1">
                  Receba recomendações personalizadas de e-books
                </Text>
              </View>
              <Switch
                value={notifications.recommendations}
                onValueChange={() => handleToggle("recommendations")}
                trackColor={{ false: colors.border, true: colors.primary }}
              />
            </View>

            {/* Promotions */}
            <View className="bg-surface rounded-lg border border-border p-4 flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-base font-semibold text-foreground">
                  🎉 Promoções
                </Text>
                <Text className="text-sm text-muted mt-1">
                  Receba notificações sobre promoções e descontos
                </Text>
              </View>
              <Switch
                value={notifications.promotions}
                onValueChange={() => handleToggle("promotions")}
                trackColor={{ false: colors.border, true: colors.primary }}
              />
            </View>
          </View>

          {/* Info */}
          <View className="bg-surface rounded-lg border border-border p-4 mt-4">
            <Text className="text-sm text-muted">
              💡 Você pode alterar essas configurações a qualquer momento. Desabilitar notificações
              não afetará suas compras ou acesso aos e-books.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
