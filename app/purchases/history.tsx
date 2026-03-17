import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
} from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";

export default function PurchasesHistoryScreen() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const colors = useColors();

  const { data: purchases, isLoading } = trpc.purchases.list.useQuery();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-success";
      case "pending":
        return "bg-warning";
      case "failed":
        return "bg-error";
      case "refunded":
        return "bg-muted";
      default:
        return "bg-primary";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "completed":
        return "Concluído";
      case "pending":
        return "Pendente";
      case "failed":
        return "Falhou";
      case "refunded":
        return "Reembolsado";
      default:
        return status;
    }
  };

  if (!isAuthenticated) {
    return (
      <ScreenContainer className="flex items-center justify-center p-6">
        <View className="gap-4 items-center">
          <Text className="text-2xl font-bold text-foreground text-center">
            Faça login para ver suas compras
          </Text>
          <TouchableOpacity
            className="bg-primary px-8 py-3 rounded-full"
            onPress={() => router.push("/auth/login")}
          >
            <Text className="text-white font-semibold">Entrar</Text>
          </TouchableOpacity>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-6">
          {/* Header */}
          <View className="flex-row items-center gap-3">
            <TouchableOpacity onPress={() => router.back()}>
              <Text className="text-primary font-semibold text-lg">←</Text>
            </TouchableOpacity>
            <Text className="text-2xl font-bold text-foreground">Minhas Compras</Text>
          </View>

          {/* Purchases List */}
          {isLoading ? (
            <ActivityIndicator size="large" color={colors.primary} />
          ) : purchases && purchases.length > 0 ? (
            <FlatList
              data={purchases}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <View className="bg-surface rounded-lg p-4 border border-border mb-3">
                  <View className="flex-row justify-between items-start gap-3">
                    <View className="flex-1">
                      <Text className="text-base font-semibold text-foreground">
                        {item.ebookId ? `E-book #${item.ebookId}` : "E-book"}
                      </Text>

                      <View className="flex-row gap-2 mt-3">
                        <View className={`px-2 py-1 rounded ${getStatusColor(item.status)}`}>
                          <Text className="text-xs font-semibold text-white">
                            {getStatusLabel(item.status)}
                          </Text>
                        </View>
                        <View className="bg-surface border border-border px-2 py-1 rounded">
                          <Text className="text-xs font-semibold text-foreground">
                            {item.paymentMethod === "pagseguro"
                              ? "PagSeguro"
                              : "Mercado Pago"}
                          </Text>
                        </View>
                      </View>

                      <View className="mt-3 gap-1">
                        <Text className="text-xs text-muted">
                          ID da Transação: {item.transactionId}
                        </Text>
                        <Text className="text-xs text-muted">
                          Data: {new Date(item.createdAt).toLocaleDateString("pt-BR")}
                        </Text>
                      </View>
                    </View>

                    <View className="items-end">
                      <Text className="text-lg font-bold text-primary">
                        R$ {(item.price / 100).toFixed(2)}
                      </Text>
                      <TouchableOpacity
                        className="mt-3 px-3 py-2 bg-primary rounded"
                        onPress={() => router.push(`/reader/${item.ebookId}`)}
                      >
                        <Text className="text-white text-xs font-semibold">Ler</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              )}
            />
          ) : (
            <View className="bg-surface rounded-lg p-6 items-center gap-3 border border-border">
              <Text className="text-base text-muted text-center">
                Você ainda não fez nenhuma compra
              </Text>
              <TouchableOpacity
                className="bg-primary px-6 py-2 rounded-full"
                onPress={() => router.push("/(tabs)/store")}
              >
                <Text className="text-white font-semibold text-sm">Explorar Loja</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
