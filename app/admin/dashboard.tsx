import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator, FlatList } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";

export default function AdminDashboardScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const colors = useColors();

  const { data: ebooks, isLoading: ebooksLoading } = trpc.ebooks.myEbooks.useQuery();
  const { data: purchases } = trpc.purchases.list.useQuery();

  const totalEbooks = ebooks?.length || 0;
  const totalSales = purchases?.length || 0;
  const totalRevenue = purchases?.reduce((sum: number, p: any) => sum + (p.price || 0), 0) || 0;

  const handleLogout = async () => {
    await logout();
    router.replace("/admin/login");
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-6">
          {/* Header */}
          <View className="flex-row items-center justify-between">
            <View className="gap-1">
              <Text className="text-3xl font-bold text-foreground">Painel Admin</Text>
              <Text className="text-sm text-muted">{user?.name || "Administrador"}</Text>
            </View>
            <TouchableOpacity
              className="bg-error px-4 py-2 rounded-lg"
              onPress={handleLogout}
            >
              <Text className="text-white font-semibold text-xs">Sair</Text>
            </TouchableOpacity>
          </View>

          {/* Statistics Cards */}
          <View className="gap-3">
            <View className="flex-row gap-3">
              <View className="flex-1 bg-surface rounded-lg p-4 border border-border">
                <Text className="text-3xl font-bold text-primary">{totalEbooks}</Text>
                <Text className="text-xs text-muted mt-2">E-books Publicados</Text>
              </View>
              <View className="flex-1 bg-surface rounded-lg p-4 border border-border">
                <Text className="text-3xl font-bold text-success">{totalSales}</Text>
                <Text className="text-xs text-muted mt-2">Vendas Totais</Text>
              </View>
            </View>

            <View className="bg-surface rounded-lg p-4 border border-border">
              <Text className="text-3xl font-bold text-primary">
                R$ {(totalRevenue / 100).toFixed(2)}
              </Text>
              <Text className="text-xs text-muted mt-2">Receita Total</Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View className="gap-3">
            <TouchableOpacity
              className="bg-primary py-4 rounded-lg items-center"
              onPress={() => router.push("/admin/upload")}
            >
              <Text className="text-white font-semibold text-base">+ Novo E-book</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="border border-primary py-4 rounded-lg items-center"
              onPress={() => router.push("/admin/ebooks")}
            >
              <Text className="text-primary font-semibold text-base">Gerenciar E-books</Text>
            </TouchableOpacity>
          </View>

          {/* Recent E-books */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">E-books Recentes</Text>

            {ebooksLoading ? (
              <ActivityIndicator size="large" color={colors.primary} />
            ) : ebooks && ebooks.length > 0 ? (
              <FlatList
                data={ebooks.slice(0, 5)}
                keyExtractor={(item) => item.id.toString()}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <View className="bg-surface rounded-lg p-4 border border-border mb-3">
                    <View className="flex-row justify-between items-start">
                      <View className="flex-1">
                        <Text className="text-base font-semibold text-foreground">
                          {item.title}
                        </Text>
                        <Text className="text-sm text-muted mt-1">{item.author}</Text>
                        <View className="flex-row gap-2 mt-2">
                          <View
                            className={`px-2 py-1 rounded ${
                              item.published ? "bg-success" : "bg-warning"
                            }`}
                          >
                            <Text className="text-xs font-semibold text-white">
                              {item.published ? "Publicado" : "Rascunho"}
                            </Text>
                          </View>
                          <View className="bg-surface border border-border px-2 py-1 rounded">
                            <Text className="text-xs font-semibold text-foreground">
                              R$ {(item.price / 100).toFixed(2)}
                            </Text>
                          </View>
                        </View>
                      </View>
                      <TouchableOpacity
                        className="px-3 py-2 bg-primary rounded"
                        onPress={() => router.push(`/admin/edit/${item.id}`)}
                      >
                        <Text className="text-white text-xs font-semibold">Editar</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              />
            ) : (
              <View className="bg-surface rounded-lg p-6 items-center gap-3 border border-border">
                <Text className="text-base text-muted text-center">
                  Você ainda não publicou nenhum e-book
                </Text>
                <TouchableOpacity
                  className="bg-primary px-6 py-2 rounded-full"
                  onPress={() => router.push("/admin/upload")}
                >
                  <Text className="text-white font-semibold text-sm">Publicar Agora</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
