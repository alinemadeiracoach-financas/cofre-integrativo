import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  FlatList,
} from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useState, useEffect } from "react";

export default function ReadingListsScreen() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const colors = useColors();

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [listName, setListName] = useState("");
  const [listDescription, setListDescription] = useState("");
  const [listColor, setListColor] = useState("#0a7ea4");

  const readingListsQuery = trpc.readingLists.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const createListMutation = trpc.readingLists.create.useMutation();
  const deleteListMutation = trpc.readingLists.delete.useMutation();

  const handleCreateList = async () => {
    if (!listName.trim()) {
      Alert.alert("Erro", "Digite o nome da lista");
      return;
    }

    try {
      await createListMutation.mutateAsync({
        name: listName,
        description: listDescription,
        color: listColor,
      });

      setListName("");
      setListDescription("");
      setListColor("#0a7ea4");
      setShowCreateForm(false);
      readingListsQuery.refetch();
      Alert.alert("Sucesso", "Lista de leitura criada!");
    } catch (error) {
      Alert.alert("Erro", "Falha ao criar lista");
      console.error(error);
    }
  };

  const handleDeleteList = (listId: number) => {
    Alert.alert("Confirmar", "Deseja deletar esta lista?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Deletar",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteListMutation.mutateAsync({ id: listId });
            readingListsQuery.refetch();
            Alert.alert("Sucesso", "Lista deletada!");
          } catch (error) {
            Alert.alert("Erro", "Falha ao deletar lista");
          }
        },
      },
    ]);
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
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Minhas Listas</Text>
            <Text className="text-sm text-muted">Organize seus e-books em listas personalizadas</Text>
          </View>

          {/* Create List Button */}
          {!showCreateForm && (
            <TouchableOpacity
              className="bg-primary rounded-lg py-3 px-4 flex-row items-center justify-center gap-2"
              onPress={() => setShowCreateForm(true)}
            >
              <Text className="text-white font-semibold">+ Nova Lista</Text>
            </TouchableOpacity>
          )}

          {/* Create Form */}
          {showCreateForm && (
            <View className="bg-surface border border-border rounded-lg p-4 gap-3">
              <Text className="text-sm font-semibold text-foreground">Nome da Lista *</Text>
              <TextInput
                placeholder="Ex: Para ler em 2026"
                placeholderTextColor={colors.muted}
                value={listName}
                onChangeText={setListName}
                className="bg-background border border-border rounded-lg px-3 py-2 text-foreground"
              />

              <Text className="text-sm font-semibold text-foreground">Descrição</Text>
              <TextInput
                placeholder="Descrição opcional"
                placeholderTextColor={colors.muted}
                value={listDescription}
                onChangeText={setListDescription}
                multiline
                numberOfLines={2}
                className="bg-background border border-border rounded-lg px-3 py-2 text-foreground"
              />

              <Text className="text-sm font-semibold text-foreground">Cor</Text>
              <View className="flex-row gap-2">
                {["#0a7ea4", "#FF6B6B", "#4ECDC4", "#45B7D1", "#FFA07A", "#98D8C8"].map((color) => (
                  <TouchableOpacity
                    key={color}
                    className={`w-10 h-10 rounded-full border-2 ${
                      listColor === color ? "border-foreground" : "border-border"
                    }`}
                    style={{ backgroundColor: color }}
                    onPress={() => setListColor(color)}
                  />
                ))}
              </View>

              <View className="flex-row gap-2">
                <TouchableOpacity
                  className="flex-1 bg-primary rounded-lg py-2 items-center"
                  onPress={handleCreateList}
                  disabled={createListMutation.isPending}
                >
                  {createListMutation.isPending ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <Text className="text-white font-semibold">Criar</Text>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  className="flex-1 bg-surface border border-border rounded-lg py-2 items-center"
                  onPress={() => setShowCreateForm(false)}
                >
                  <Text className="text-foreground font-semibold">Cancelar</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Lists */}
          {readingListsQuery.isLoading ? (
            <ActivityIndicator size="large" color={colors.primary} />
          ) : readingListsQuery.data && readingListsQuery.data.length > 0 ? (
            <View className="gap-3">
              {readingListsQuery.data.map((list: any) => (
                <TouchableOpacity
                  key={list.id}
                  className="bg-surface border border-border rounded-lg p-4 flex-row items-center justify-between"
                  onPress={() => router.push(`/reading-lists/${list.id}`)}
                >
                  <View className="flex-1 gap-1">
                    <View className="flex-row items-center gap-2">
                      <View
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: list.color }}
                      />
                      <Text className="text-base font-semibold text-foreground">{list.name}</Text>
                    </View>
                    {list.description && (
                      <Text className="text-xs text-muted">{list.description}</Text>
                    )}
                  </View>
                  <TouchableOpacity
                    onPress={() => handleDeleteList(list.id)}
                    className="p-2"
                  >
                    <Text className="text-lg">🗑️</Text>
                  </TouchableOpacity>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View className="items-center gap-2 py-8">
              <Text className="text-2xl">📚</Text>
              <Text className="text-foreground font-semibold">Nenhuma lista criada</Text>
              <Text className="text-sm text-muted text-center">
                Crie sua primeira lista para organizar seus e-books
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
