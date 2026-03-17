import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useState } from "react";
import * as DocumentPicker from "expo-document-picker";

export default function AdminUploadScreen() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const colors = useColors();

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Ficção");
  const [price, setPrice] = useState("");
  const [pages, setPages] = useState("");
  const [selectedFile, setSelectedFile] = useState<any>(null);
  const [isUploading, setIsUploading] = useState(false);

  const createEbookMutation = trpc.ebooks.create.useMutation();

  const handleSelectFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "application/epub+zip"],
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setSelectedFile(result.assets[0]);
      }
    } catch (error) {
      Alert.alert("Erro", "Falha ao selecionar arquivo");
    }
  };

  const handleCreateEbook = async () => {
    if (!title || !author || !price || !selectedFile) {
      Alert.alert("Erro", "Preencha todos os campos obrigatórios");
      return;
    }

    setIsUploading(true);
    try {
      // In a real app, you would upload the file to S3 first
      // For now, we'll use a placeholder URL
      const fileUrl = selectedFile.uri;
      const fileType = selectedFile.name.endsWith(".pdf") ? "pdf" : "epub";

      await createEbookMutation.mutateAsync({
        title,
        author,
        description,
        category,
        price: Math.round(parseFloat(price) * 100),
        pages: pages ? parseInt(pages, 10) : 100,
        fileUrl,
        fileType,
        language: "pt-BR",
      });

      Alert.alert("Sucesso", "E-book criado com sucesso!");
      router.back();
    } catch (error) {
      Alert.alert("Erro", "Falha ao criar e-book");
      console.error(error);
    } finally {
      setIsUploading(false);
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
            <Text className="text-2xl font-bold text-foreground">Novo E-book</Text>
          </View>

          {/* Form */}
          <View className="gap-4">
            {/* Title */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Título *</Text>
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
              <Text className="text-sm font-semibold text-foreground">Autor *</Text>
              <TextInput
                placeholder="Digite o nome do autor"
                placeholderTextColor={colors.muted}
                value={author}
                onChangeText={setAuthor}
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
              />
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
              <Text className="text-sm font-semibold text-foreground">Preço (R$) *</Text>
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
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
              />
            </View>

            {/* File Upload */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Arquivo (PDF/EPUB) *</Text>
              <TouchableOpacity
                className="bg-surface border-2 border-dashed border-border rounded-lg px-4 py-6 items-center"
                onPress={handleSelectFile}
              >
                {selectedFile ? (
                  <View className="items-center gap-2">
                    <Text className="text-lg">✓</Text>
                    <Text className="text-sm font-semibold text-success">
                      {selectedFile.name}
                    </Text>
                    <Text className="text-xs text-muted">Clique para alterar</Text>
                  </View>
                ) : (
                  <View className="items-center gap-2">
                    <Text className="text-2xl">📁</Text>
                    <Text className="text-sm font-semibold text-foreground">
                      Selecione um arquivo
                    </Text>
                    <Text className="text-xs text-muted">PDF ou EPUB</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            className={`py-4 rounded-lg items-center ${
              isUploading ? "bg-muted" : "bg-primary"
            }`}
            onPress={handleCreateEbook}
            disabled={isUploading}
          >
            {isUploading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-semibold text-base">Publicar E-book</Text>
            )}
          </TouchableOpacity>

          {/* Info */}
          <View className="bg-surface rounded-lg p-4 border border-border gap-2">
            <Text className="text-xs font-semibold text-foreground">
              ℹ️ Informações Importantes
            </Text>
            <Text className="text-xs text-muted">
              • Todos os campos marcados com * são obrigatórios{"\n"}• O arquivo será armazenado
              de forma segura{"\n"}• Você poderá editar os detalhes depois
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
