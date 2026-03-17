import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Dimensions,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useState, useRef } from "react";
import { GestureDetector, Gesture } from "react-native-gesture-handler";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";

interface DrawingStroke {
  points: { x: number; y: number }[];
  color: string;
  width: number;
}

export default function AnnotationsScreen() {
  const router = useRouter();
  const { ebookId } = useLocalSearchParams();
  const { isAuthenticated } = useAuth();
  const colors = useColors();

  const ebookIdNum = typeof ebookId === "string" ? parseInt(ebookId, 10) : 0;
  const [pageNumber, setPageNumber] = useState(1);
  const [annotationType, setAnnotationType] = useState<"drawing" | "text">("drawing");
  const [textContent, setTextContent] = useState("");
  const [strokeColor, setStrokeColor] = useState(colors.foreground);
  const [strokeWidth, setStrokeWidth] = useState(3);
  const [isErasing, setIsErasing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const canvasRef = useRef<View>(null);
  const canvasWidth = Dimensions.get("window").width - 32;
  const canvasHeight = 400;

  const { data: annotations, refetch } = trpc.annotations.list.useQuery(
    { ebookId: ebookIdNum },
    { enabled: isAuthenticated }
  );

  const createAnnotationMutation = trpc.annotations.create.useMutation();

  const handleSaveAnnotation = async () => {
    if (annotationType === "text" && !textContent.trim()) {
      Alert.alert("Erro", "Digite algum texto para salvar");
      return;
    }

    setIsSaving(true);
    try {
      await createAnnotationMutation.mutateAsync({
        ebookId: ebookIdNum,
        pageNumber,
        annotationType,
        content: annotationType === "text" ? textContent : JSON.stringify({}),
      });

      Alert.alert("Sucesso", "Anotação salva com sucesso!");

      if (annotationType === "text") {
        setTextContent("");
      }

      refetch();
    } catch (error) {
      Alert.alert("Erro", "Falha ao salvar anotação");
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <ScreenContainer className="flex items-center justify-center p-6">
        <View className="gap-4 items-center">
          <Text className="text-2xl font-bold text-foreground text-center">
            Faça login para fazer anotações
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
            <View className="flex-1">
              <Text className="text-2xl font-bold text-foreground">Anotações</Text>
              <Text className="text-sm text-muted">E-book #{ebookIdNum}</Text>
            </View>
          </View>

          {/* Page Number Input */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Número da Página</Text>
            <TextInput
              placeholder="Digite o número da página"
              placeholderTextColor={colors.muted}
              value={pageNumber.toString()}
              onChangeText={(text) => setPageNumber(parseInt(text, 10) || 1)}
              keyboardType="number-pad"
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
            />
          </View>

          {/* Annotation Type Selector */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Tipo de Anotação</Text>
            <View className="flex-row gap-2">
              <TouchableOpacity
                className={`flex-1 py-3 rounded-lg border ${
                  annotationType === "drawing"
                    ? "bg-primary border-primary"
                    : "bg-surface border-border"
                }`}
                onPress={() => setAnnotationType("drawing")}
              >
                <Text
                  className={`text-center font-semibold ${
                    annotationType === "drawing" ? "text-white" : "text-foreground"
                  }`}
                >
                  ✏️ Desenho
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className={`flex-1 py-3 rounded-lg border ${
                  annotationType === "text"
                    ? "bg-primary border-primary"
                    : "bg-surface border-border"
                }`}
                onPress={() => setAnnotationType("text")}
              >
                <Text
                  className={`text-center font-semibold ${
                    annotationType === "text" ? "text-white" : "text-foreground"
                  }`}
                >
                  📝 Texto
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Drawing Canvas */}
          {annotationType === "drawing" ? (
            <>
              {/* Canvas Area */}
              <View
                ref={canvasRef}
                className="bg-background border-2 border-border rounded-lg"
                style={{ height: canvasHeight }}
              >
                <View className="flex-1 items-center justify-center">
                  <Text className="text-muted text-center">
                    Área de desenho{"\n"}(Funcionalidade em desenvolvimento)
                  </Text>
                </View>
              </View>

              {/* Color Picker */}
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Cores</Text>
                <View className="flex-row gap-2">
                  {[colors.foreground, "#FF6B6B", "#4ECDC4", "#FFE66D"].map((color) => (
                    <TouchableOpacity
                      key={color}
                      className={`w-10 h-10 rounded-full border-2 ${
                        strokeColor === color ? "border-primary" : "border-border"
                      }`}
                      style={{ backgroundColor: color }}
                      onPress={() => {
                        setStrokeColor(color);
                        setIsErasing(false);
                      }}
                    />
                  ))}
                  <TouchableOpacity
                    className={`w-10 h-10 rounded-full border-2 items-center justify-center ${
                      isErasing ? "border-primary" : "border-border"
                    }`}
                    style={{ backgroundColor: colors.surface }}
                    onPress={() => setIsErasing(!isErasing)}
                  >
                    <Text className="text-lg">🗑️</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Stroke Width */}
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">
                  Tamanho: {strokeWidth}px
                </Text>
                <View className="flex-row gap-2">
                  {[2, 3, 5, 8].map((size) => (
                    <TouchableOpacity
                      key={size}
                      className={`flex-1 py-2 rounded-lg border ${
                        strokeWidth === size
                          ? "bg-primary border-primary"
                          : "bg-surface border-border"
                      }`}
                      onPress={() => setStrokeWidth(size)}
                    >
                      <Text
                        className={`text-center font-semibold ${
                          strokeWidth === size ? "text-white" : "text-foreground"
                        }`}
                      >
                        {size}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </>
          ) : (
            <>
              {/* Text Input */}
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Seu Texto</Text>
                <TextInput
                  placeholder="Digite sua anotação aqui..."
                  placeholderTextColor={colors.muted}
                  value={textContent}
                  onChangeText={setTextContent}
                  multiline
                  numberOfLines={6}
                  className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                  textAlignVertical="top"
                />
              </View>

              {/* Character Count */}
              <Text className="text-xs text-muted text-right">
                {textContent.length} caracteres
              </Text>
            </>
          )}

          {/* Saved Annotations */}
          {annotations && annotations.length > 0 && (
            <View className="gap-3">
              <Text className="text-lg font-semibold text-foreground">
                Anotações Salvas ({annotations.length})
              </Text>
              {annotations.map((annotation) => (
                <View
                  key={annotation.id}
                  className="bg-surface rounded-lg p-4 border border-border"
                >
                  <View className="flex-row justify-between items-start gap-2">
                    <View className="flex-1">
                      <View className="flex-row gap-2 mb-2">
                        <View className="bg-primary px-2 py-1 rounded">
                          <Text className="text-xs font-semibold text-white">
                            Página {annotation.pageNumber}
                          </Text>
                        </View>
                        <View className="bg-surface border border-border px-2 py-1 rounded">
                          <Text className="text-xs font-semibold text-foreground">
                            {annotation.annotationType === "text" ? "📝 Texto" : "✏️ Desenho"}
                          </Text>
                        </View>
                      </View>
                      {annotation.annotationType === "text" && (
                        <Text className="text-sm text-foreground">
                          {annotation.content}
                        </Text>
                      )}
                      <Text className="text-xs text-muted mt-2">
                        {new Date(annotation.createdAt).toLocaleDateString("pt-BR")}
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Save Button */}
          <TouchableOpacity
            className={`py-4 rounded-lg items-center ${
              isSaving ? "bg-muted" : "bg-primary"
            }`}
            onPress={handleSaveAnnotation}
            disabled={isSaving}
          >
            {isSaving ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-semibold text-base">Salvar Anotação</Text>
            )}
          </TouchableOpacity>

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
