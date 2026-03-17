import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useState } from "react";

export default function AdminEbooksScreen() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const colors = useColors();
  const [filterStatus, setFilterStatus] = useState<"all" | "published" | "draft">("all");

  const { data: ebooks, isLoading, refetch } = trpc.ebooks.myEbooks.useQuery();
  const deleteEbookMutation = trpc.ebooks.delete.useMutation();
  const updateEbookMutation = trpc.ebooks.update.useMutation();

  const filteredEbooks = ebooks?.filter((book: any) => {
    if (filterStatus === "published") return book.published;
    if (filterStatus === "draft") return !book.published;
    return true;
  }) || [];

  const handleDelete = (id: number, title: string) => {
    Alert.alert("Confirmar Exclusão", `Tem certeza que deseja deletar "${title}"?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Deletar",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteEbookMutation.mutateAsync({ id });
            refetch();
            Alert.alert("Sucesso", "E-book deletado com sucesso!");
          } catch (error) {
            Alert.alert("Erro", "Falha ao deletar e-book");
          }
        },
      },
    ]);
  };

  const handlePublish = async (id: number, currentStatus: number) => {
    try {
      await updateEbookMutation.mutateAsync({
        id,
        published: currentStatus ? 0 : 1,
      });
      refetch();
      Alert.alert(
        "Sucesso",
        `E-book ${!currentStatus ? "publicado" : "despublicado"} com sucesso!`
      );
    } catch (error) {
      Alert.alert("Erro", "Falha ao atualizar status do e-book");
    }
  };

  if (!isAuthenticated) {
    return (
      <ScreenContainer className="flex items-center justify-center p-6">
        <View className="gap-4 items-center">
          <Text className="text-2xl font-bold text-foreground text-center">
            Faça login para acessar
          </Text>
          <TouchableOpacity
            className="bg-primary px-8 py-3 rounded-full"
            onPress={() => router.push("/admin/login")}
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
            <Text className="text-2xl font-bold text-foreground">Meus E-books</Text>
          </View>

          {/* Filter Buttons */}
          <View className="flex-row gap-2">
            {(["all", "published", "draft"] as const).map((status) => (
              <TouchableOpacity
                key={status}
                className={`px-4 py-2 rounded-full border ${
                  filterStatus === status
                    ? "bg-primary border-primary"
                    : "bg-surface border-border"
                }`}
                onPress={() => setFilterStatus(status)}
              >
                <Text
                  className={`text-xs font-semibold ${
                    filterStatus === status ? "text-white" : "text-foreground"
                  }`}
                >
                  {status === "all" ? "Todos" : status === "published" ? "Publicados" : "Rascunhos"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* E-books List */}
          {isLoading ? (
            <ActivityIndicator size="large" color={colors.primary} />
          ) : filteredEbooks.length > 0 ? (
            <FlatList
              data={filteredEbooks}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <View className="bg-surface rounded-lg p-4 border border-border mb-3">
                  <View className="flex-row justify-between items-start gap-3">
                    <View className="flex-1">
                      <Text className="text-base font-semibold text-foreground">
                        {item.title}
                      </Text>
                      <Text className="text-sm text-muted mt-1">{item.author}</Text>

                      <View className="flex-row gap-2 mt-3">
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
                        <View className="bg-surface border border-border px-2 py-1 rounded">
                          <Text className="text-xs font-semibold text-foreground">
                            {item.pages} pgs
                          </Text>
                        </View>
                      </View>
                    </View>

                    {/* Actions */}
                    <View className="gap-2">
                      <TouchableOpacity
                        className="px-3 py-2 bg-primary rounded"
                        onPress={() => router.push(`/admin/edit/${item.id}`)}
                      >
                        <Text className="text-white text-xs font-semibold">Editar</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        className="px-3 py-2 bg-primary rounded"
                        onPress={() => router.push({
                          pathname: "/admin/activities/[ebookId]",
                          params: { ebookId: item.id },
                        } as any)}
                      >
                        <Text className="text-white text-xs font-semibold">Atividades</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        className={`px-3 py-2 rounded ${
                          item.published ? "bg-warning" : "bg-success"
                        }`}
                        onPress={() => handlePublish(item.id, item.published as number)}
                      >
                        <Text className="text-white text-xs font-semibold">
                          {item.published ? "Despub." : "Pub."}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        className="px-3 py-2 bg-error rounded"
                        onPress={() => handleDelete(item.id, item.title)}
                      >
                        <Text className="text-white text-xs font-semibold">Del.</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              )}
            />
          ) : (
            <View className="bg-surface rounded-lg p-6 items-center gap-3 border border-border">
              <Text className="text-base text-muted text-center">
                {filterStatus === "all"
                  ? "Você ainda não publicou nenhum e-book"
                  : `Nenhum e-book ${filterStatus === "published" ? "publicado" : "em rascunho"}`}
              </Text>
              <TouchableOpacity
                className="bg-primary px-6 py-2 rounded-full"
                onPress={() => router.push("/admin/upload")}
              >
                <Text className="text-white font-semibold text-sm">Criar E-book</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Create Button */}
          {filteredEbooks.length > 0 && (
            <TouchableOpacity
              className="bg-primary py-4 rounded-lg items-center"
              onPress={() => router.push("/admin/upload")}
            >
              <Text className="text-white font-semibold text-base">+ Novo E-book</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
