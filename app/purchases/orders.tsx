import { useRouter } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { LanguageSelectorButton } from "@/components/language-selector-button";
import { useTranslate } from "@/hooks/use-translation";
import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  RefreshControl,
} from "react-native";

export default function OrdersScreen() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const colors = useColors();
  const { t } = useTranslate();
  const [refreshing, setRefreshing] = useState(false);

  const { data: purchases, isLoading, refetch } = trpc.purchases.list.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return colors.success;
      case "pending":
        return colors.warning;
      case "failed":
        return colors.error;
      default:
        return colors.muted;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "completed":
        return t('purchases.paid', '✅ Pago');
      case "pending":
        return t('purchases.pending', '⏳ Pendente');
      case "failed":
        return t('purchases.failed', '❌ Falhou');
      default:
        return t('purchases.unknown', '❓ Desconhecido');
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (!isAuthenticated) {
    return (
      <ScreenContainer className="flex items-center justify-center p-6">
        <Text className="text-foreground text-center mb-4">
          {t('purchases.loginRequired', 'Faça login para visualizar seus pedidos')}
        </Text>
        <TouchableOpacity
          className="bg-primary px-6 py-3 rounded-lg"
          onPress={() => router.push("/auth/login")}
        >
          <Text className="text-white font-semibold">{t('auth.login', 'Fazer Login')}</Text>
        </TouchableOpacity>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-4">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View className="gap-4">
          {/* Header with Language Selector */}
          <View className="flex-row items-center gap-3 mb-2">
            <TouchableOpacity onPress={() => router.back()}>
              <Text className="text-2xl">←</Text>
            </TouchableOpacity>
            <Text className="text-2xl font-bold text-foreground flex-1">{t('purchases.myOrders', 'Meus Pedidos')}</Text>
            <LanguageSelectorButton compact={true} />
          </View>

          {/* Orders List */}
          {isLoading ? (
            <View className="flex items-center justify-center py-12">
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : purchases && purchases.length > 0 ? (
            <FlatList
              data={purchases}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <TouchableOpacity
                  className="bg-surface rounded-lg border border-border p-4 mb-3 active:opacity-70"
                  onPress={() => router.push(`/ebook-details/${item.ebookId}`)}
                >
                  {/* Order Header */}
                  <View className="flex-row items-center justify-between mb-3">
                    <View className="flex-1">
                      <Text className="text-sm text-muted">Pedido #{item.id}</Text>
                      <Text className="text-xs text-muted mt-1">
                        {formatDate(item.createdAt)}
                      </Text>
                    </View>
                    <View
                      className="px-3 py-1 rounded-full"
                      style={{ backgroundColor: `${getStatusColor(item.status)}20` }}
                    >
                      <Text
                        className="text-xs font-semibold"
                        style={{ color: getStatusColor(item.status) }}
                      >
                        {getStatusLabel(item.status)}
                      </Text>
                    </View>
                  </View>

                  {/* Order Details */}
                  <View className="border-t border-border pt-3 gap-2">
                    <View className="flex-row items-center justify-between">
                      <Text className="text-sm text-muted">Método de Pagamento:</Text>
                      <Text className="text-sm font-semibold text-foreground capitalize">
                        {item.paymentMethod === "pagseguro" ? "PagSeguro" : "Mercado Pago"}
                      </Text>
                    </View>

                    <View className="flex-row items-center justify-between">
                      <Text className="text-sm text-muted">Valor:</Text>
                      <Text className="text-sm font-semibold text-foreground">
                        R$ {(item.price / 100).toFixed(2)}
                      </Text>
                    </View>

                    {item.transactionId && (
                      <View className="flex-row items-center justify-between">
                        <Text className="text-sm text-muted">ID da Transação:</Text>
                        <Text className="text-xs font-mono text-foreground">
                          {item.transactionId.substring(0, 12)}...
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* Action Button */}
                  <TouchableOpacity
                    className="bg-primary rounded-lg p-3 mt-3 items-center"
                    onPress={() => router.push(`/reader/${item.ebookId}`)}
                  >
                    <Text className="text-white font-semibold">📖 Acessar E-book</Text>
                  </TouchableOpacity>
                </TouchableOpacity>
              )}
            />
          ) : (
            <View className="bg-surface rounded-lg p-8 items-center border border-border">
              <Text className="text-4xl mb-3">📭</Text>
              <Text className="text-foreground font-semibold mb-2 text-center">
                Nenhum pedido realizado
              </Text>
              <Text className="text-muted text-center text-sm mb-4">
                Comece a comprar e-books na loja para ver seus pedidos aqui
              </Text>
              <TouchableOpacity
                className="bg-primary px-6 py-3 rounded-lg"
                onPress={() => router.push("/(tabs)/store")}
              >
                <Text className="text-white font-semibold">Ir para a Loja</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
