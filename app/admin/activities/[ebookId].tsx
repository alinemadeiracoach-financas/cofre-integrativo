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
import { useLocalSearchParams, useRouter } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useState } from "react";

export default function ActivitiesManagementScreen() {
  const router = useRouter();
  const { ebookId } = useLocalSearchParams();
  const { user } = useAuth();
  const colors = useColors();

  const ebookIdNum = typeof ebookId === "string" ? parseInt(ebookId, 10) : 0;

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [pageNumber, setPageNumber] = useState("");
  const [activityType, setActivityType] = useState<"multiple_choice" | "text_input" | "essay">(
    "multiple_choice"
  );
  const [content, setContent] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const { data: activities, refetch } = trpc.activities.list.useQuery({
    ebookId: ebookIdNum,
  });

  const createActivityMutation = trpc.activities.create.useMutation();
  const deleteActivityMutation = trpc.activities.delete.useMutation();

  const handleSaveActivity = async () => {
    if (!title.trim() || !pageNumber || !content.trim()) {
      Alert.alert("Erro", "Preencha todos os campos obrigatórios");
      return;
    }

    setIsSaving(true);
    try {
      await createActivityMutation.mutateAsync({
        ebookId: ebookIdNum,
        title,
        description,
        pageNumber: parseInt(pageNumber, 10),
        activityType,
        content,
      });

      Alert.alert("Sucesso", "Atividade criada com sucesso!");
      setTitle("");
      setDescription("");
      setPageNumber("");
      setContent("");
      setShowForm(false);
      refetch();
    } catch (error) {
      Alert.alert("Erro", "Falha ao criar atividade");
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteActivity = (activityId: number) => {
    Alert.alert("Confirmar", "Deseja deletar esta atividade?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Deletar",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteActivityMutation.mutateAsync({ id: activityId });
            Alert.alert("Sucesso", "Atividade deletada");
            refetch();
          } catch (error) {
            Alert.alert("Erro", "Falha ao deletar atividade");
          }
        },
      },
    ]);
  };

  const getActivityTypeLabel = (type: string) => {
    switch (type) {
      case "multiple_choice":
        return "Múltipla Escolha";
      case "text":
        return "Resposta Curta";
      case "essay":
        return "Dissertação";
      default:
        return type;
    }
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-6">
          {/* Header */}
          <View className="flex-row items-center gap-3">
            <TouchableOpacity onPress={() => router.back()}>
              <Text className="text-primary font-semibold text-lg">←</Text>
            </TouchableOpacity>
            <View className="flex-1">
              <Text className="text-2xl font-bold text-foreground">Atividades</Text>
              <Text className="text-sm text-muted">E-book #{ebookIdNum}</Text>
            </View>
          </View>

          {/* Add Activity Button */}
          <TouchableOpacity
            className="bg-primary py-4 rounded-lg items-center"
            onPress={() => setShowForm(!showForm)}
          >
            <Text className="text-white font-semibold text-base">
              {showForm ? "✕ Cancelar" : "+ Nova Atividade"}
            </Text>
          </TouchableOpacity>

          {/* Activity Form */}
          {showForm && (
            <View className="bg-surface rounded-lg p-4 border border-border gap-4">
              <Text className="text-lg font-semibold text-foreground">Nova Atividade</Text>

              {/* Title */}
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Título *</Text>
                <TextInput
                  placeholder="Ex: Compreensão do Capítulo 1"
                  placeholderTextColor={colors.muted}
                  value={title}
                  onChangeText={setTitle}
                  className="bg-background border border-border rounded-lg px-4 py-3 text-foreground"
                />
              </View>

              {/* Description */}
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Descrição</Text>
                <TextInput
                  placeholder="Descrição opcional da atividade"
                  placeholderTextColor={colors.muted}
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  numberOfLines={3}
                  className="bg-background border border-border rounded-lg px-4 py-3 text-foreground"
                  textAlignVertical="top"
                />
              </View>

              {/* Page Number */}
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Página *</Text>
                <TextInput
                  placeholder="Número da página"
                  placeholderTextColor={colors.muted}
                  value={pageNumber}
                  onChangeText={setPageNumber}
                  keyboardType="number-pad"
                  className="bg-background border border-border rounded-lg px-4 py-3 text-foreground"
                />
              </View>

              {/* Activity Type */}
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Tipo de Atividade *</Text>
                <View className="flex-row gap-2">
                  {["multiple_choice", "text_input", "essay"].map((type) => (
                    <TouchableOpacity
                      key={type}
                      className={`flex-1 py-2 rounded-lg border ${
                        activityType === type
                          ? "bg-primary border-primary"
                          : "bg-background border-border"
                      }`}
                      onPress={() =>
                        setActivityType(type as "multiple_choice" | "text_input" | "essay")
                      }
                    >
                      <Text
                        className={`text-center text-xs font-semibold ${
                          activityType === type ? "text-white" : "text-foreground"
                        }`}
                      >
                        {getActivityTypeLabel(type)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Content */}
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">
                  Conteúdo *{" "}
                  <Text className="text-xs text-muted">
                    (JSON para múltipla escolha)
                  </Text>
                </Text>
                <TextInput
                  placeholder={
                    activityType === "multiple_choice"
                      ? '{"question":"...","options":["A","B"],"correctAnswer":0}'
                      : "Conteúdo da atividade"
                  }
                  placeholderTextColor={colors.muted}
                  value={content}
                  onChangeText={setContent}
                  multiline
                  numberOfLines={5}
                  className="bg-background border border-border rounded-lg px-4 py-3 text-foreground text-xs"
                  textAlignVertical="top"
                />
              </View>

              {/* Save Button */}
              <TouchableOpacity
                className={`py-4 rounded-lg items-center ${
                  isSaving ? "bg-muted" : "bg-primary"
                }`}
                onPress={handleSaveActivity}
                disabled={isSaving}
              >
                {isSaving ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text className="text-white font-semibold text-base">Salvar Atividade</Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* Activities List */}
          {activities && activities.length > 0 ? (
            <View className="gap-3">
              <Text className="text-lg font-semibold text-foreground">
                Atividades ({activities.length})
              </Text>
              <FlatList
                data={activities}
                keyExtractor={(item) => item.id.toString()}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <View className="bg-surface rounded-lg p-4 border border-border mb-3">
                    <View className="flex-row justify-between items-start gap-3">
                      <View className="flex-1">
                        <Text className="text-base font-semibold text-foreground">
                          {item.title}
                        </Text>

                        {item.description && (
                          <Text className="text-sm text-muted mt-1">{item.description}</Text>
                        )}

                        <View className="flex-row gap-2 mt-3">
                          <View className="bg-primary px-2 py-1 rounded">
                            <Text className="text-xs font-semibold text-white">
                              Página {item.pageNumber}
                            </Text>
                          </View>
                          <View className="bg-surface border border-border px-2 py-1 rounded">
                            <Text className="text-xs font-semibold text-foreground">
                              {getActivityTypeLabel(item.activityType)}
                            </Text>
                          </View>
                        </View>

                        <Text className="text-xs text-muted mt-2">
                          {new Date(item.createdAt).toLocaleDateString("pt-BR")}
                        </Text>
                      </View>

                      <TouchableOpacity
                        className="px-3 py-2 bg-error rounded"
                        onPress={() => handleDeleteActivity(item.id)}
                      >
                        <Text className="text-white text-xs font-semibold">🗑️</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              />
            </View>
          ) : (
            <View className="bg-surface rounded-lg p-6 items-center gap-3 border border-border">
              <Text className="text-base text-muted text-center">
                Nenhuma atividade criada ainda
              </Text>
              <TouchableOpacity
                className="bg-primary px-6 py-2 rounded-full"
                onPress={() => setShowForm(true)}
              >
                <Text className="text-white font-semibold text-sm">Criar Primeira Atividade</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Back Button */}
          <TouchableOpacity
            className="py-3 rounded-lg items-center border border-border"
            onPress={() => router.back()}
          >
            <Text className="text-foreground font-semibold text-base">Voltar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
