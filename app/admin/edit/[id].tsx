import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useState, useEffect } from "react";

export default function AdminEditEbookScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { isAuthenticated } = useAuth();
  const colors = useColors();

  const ebookId = typeof id === "string" ? parseInt(id, 10) : 0;

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Ficção");
  const [price, setPrice] = useState("");
  const [pages, setPages] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const { data: ebook, isLoading } = trpc.ebooks.getById.useQuery({ id: ebookId });
  const updateEbookMutation = trpc.ebooks.update.useMutation();

  useEffect(() => {
    if (ebook) {
      setTitle(ebook.title);
      setAuthor(ebook.author);
      setDescription(ebook.description || "");
      setCategory(ebook.category);
      setPrice((ebook.price / 100).toString());
      setPages(ebook.pages?.toString() || "");
    }
  }, [ebook]);

  const handleUpdateEbook = async () => {
    if (!title || !author || !price) {
      Alert.alert("Erro", "Preencha todos os campos obrigatórios");
      return;
    }

    setIsUpdating(true);
    try {
      await updateEbookMutation.mutateAsync({
        id: ebookId,
        title,
        description,
        price: Math.round(parseFloat(price) * 100),
      });

      Alert.alert("Sucesso", "E-book atualizado com sucesso!");
      router.back();
    } catch (error) {
      Alert.alert("Erro", "Falha ao atualizar e-book");
      console.error(error);
    } finally {
      setIsUpdating(false);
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

  if (isLoading) {
    return (
      <ScreenContainer className="flex items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  if (!ebook) {
    return (
      <ScreenContainer className="flex items-center justify-center p-6">
        <View className="gap-4 items-center">
          <Text className="text-2xl font-bold text-foreground text-center">
            E-book não encontrado
          </Text>
          <TouchableOpacity
            className="bg-primary px-8 py-3 rounded-full"
            onPress={() => router.back()}
          >
            <Text className="text-white font-semibold">Voltar</Text>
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
            <Text className="text-2xl font-bold text-foreground">Editar E-book</Text>
          </View>

          {/* Form */}
          <View className="gap-4">
            {/* Title */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Título</Text>
              <TextInput
                placeholder="Digite o título do e-book"
                placeholderTextColor={colors.muted}
                value={title}
                onChangeText={setTitle}
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
              />
            </View>

            {/* Author */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Autor</Text>
              <TextInput
                placeholder="Digite o nome do autor"
                placeholderTextColor={colors.muted}
                value={author}
                onChangeText={setAuthor}
                editable={false}
                className="bg-surface border border-border rounded-lg px-4 py-3 text-muted"
              />
              <Text className="text-xs text-muted">Não pode ser alterado</Text>
            </View>

            {/* Description */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Descrição</Text>
              <TextInput
                placeholder="Digite a descrição do e-book"
                placeholderTextColor={colors.muted}
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={4}
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
              />
            </View>

            {/* Category */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Categoria</Text>
              <View className="flex-row gap-2">
                {["Ficção", "Não-ficção", "Técnico", "Educação"].map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    className={`px-4 py-2 rounded-full border ${
                      category === cat
                        ? "bg-primary border-primary"
                        : "bg-surface border-border"
                    }`}
                    onPress={() => setCategory(cat)}
                  >
                    <Text
                      className={`text-xs font-semibold ${
                        category === cat ? "text-white" : "text-foreground"
                      }`}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Price */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Preço (R$)</Text>
              <TextInput
                placeholder="0.00"
                placeholderTextColor={colors.muted}
                value={price}
                onChangeText={setPrice}
                keyboardType="decimal-pad"
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
              />
            </View>

            {/* Pages */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Número de Páginas</Text>
              <TextInput
                placeholder="100"
                placeholderTextColor={colors.muted}
                value={pages}
                onChangeText={setPages}
                keyboardType="number-pad"
                editable={false}
                className="bg-surface border border-border rounded-lg px-4 py-3 text-muted"
              />
              <Text className="text-xs text-muted">Não pode ser alterado</Text>
            </View>

            {/* File Info */}
            <View className="bg-surface rounded-lg p-4 border border-border gap-2">
              <Text className="text-xs font-semibold text-foreground">ℹ️ Informações do Arquivo</Text>
              <Text className="text-xs text-muted">
                Tipo: {ebook.fileType.toUpperCase()}{"\n"}
                Publicado: {ebook.published ? "Sim" : "Não"}{"\n"}
                Criado: {new Date(ebook.createdAt).toLocaleDateString("pt-BR")}
              </Text>
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            className={`py-4 rounded-lg items-center ${
              isUpdating ? "bg-muted" : "bg-primary"
            }`}
            onPress={handleUpdateEbook}
            disabled={isUpdating}
          >
            {isUpdating ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-semibold text-base">Salvar Alterações</Text>
            )}
          </TouchableOpacity>

          {/* Info */}
          <View className="bg-surface rounded-lg p-4 border border-border gap-2">
            <Text className="text-xs font-semibold text-foreground">
              ℹ️ Informações Importantes
            </Text>
            <Text className="text-xs text-muted">
              • Você pode editar título, descrição e preço{"\n"}• Autor e número de páginas não
              podem ser alterados{"\n"}• Para alterar o arquivo, crie um novo e-book
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
