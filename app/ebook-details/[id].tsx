import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useState, useEffect } from "react";

export default function EbookDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { isAuthenticated } = useAuth();
  const colors = useColors();

  const ebookId = typeof id === "string" ? parseInt(id, 10) : 0;

  const { data: ebook, isLoading } = trpc.ebooks.getById.useQuery({
    id: ebookId,
  });

  const { data: hasPurchased } = trpc.purchases.hasPurchased.useQuery(
    { ebookId },
    { enabled: isAuthenticated }
  );

  const [isFav, setIsFav] = useState(false);

  const isFavoriteQuery = trpc.favorites.isFavorite.useQuery(
    { ebookId },
    { enabled: isAuthenticated }
  );
  const toggleFavoriteMutation = trpc.favorites.toggle.useMutation();

  useEffect(() => {
    if (isFavoriteQuery.data !== undefined) {
      setIsFav(isFavoriteQuery.data);
    }
  }, [isFavoriteQuery.data]);

  const handleToggleFavorite = async () => {
    try {
      const result = await toggleFavoriteMutation.mutateAsync({
        ebookId,
      });
      setIsFav(result);
    } catch (error) {
      console.error(error);
    }
  };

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
          {/* Back Button */}
          <TouchableOpacity onPress={() => router.back()}>
            <Text className="text-primary font-semibold">← Voltar</Text>
          </TouchableOpacity>

          {/* Cover Image */}
          <View className="items-center">
            <View className="w-40 h-56 bg-primary rounded-lg items-center justify-center shadow-lg">
              <Text className="text-6xl">📖</Text>
            </View>
          </View>

          {/* Book Info */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">{ebook.title}</Text>
            <Text className="text-lg text-muted">{ebook.author}</Text>
            <View className="flex-row gap-2 mt-2">
              <View className="bg-primary rounded-full px-3 py-1">
                <Text className="text-xs font-semibold text-white">{ebook.category}</Text>
              </View>
              <View className="bg-surface rounded-full px-3 py-1 border border-border">
                <Text className="text-xs font-semibold text-foreground">
                  {ebook.pages} páginas
                </Text>
              </View>
            </View>
          </View>

          {/* Rating */}
          <View className="flex-row items-center gap-2">
            <Text className="text-xl">⭐</Text>
            <Text className="text-sm text-muted">4.5 (128 avaliações)</Text>
          </View>

          {/* Description */}
          <View className="gap-2">
            <Text className="text-lg font-semibold text-foreground">Descrição</Text>
            <Text className="text-base text-muted leading-relaxed">
              {ebook.description ||
                "Este é um excelente e-book com conteúdo de qualidade. Perfeito para leitura em qualquer hora e lugar."}
            </Text>
          </View>

          {/* Details */}
          <View className="bg-surface rounded-lg p-4 border border-border gap-3">
            <View className="flex-row justify-between">
              <Text className="text-sm text-muted">Idioma:</Text>
              <Text className="text-sm font-semibold text-foreground">
                {ebook.language === "pt-BR" ? "Português (BR)" : ebook.language}
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-sm text-muted">Formato:</Text>
              <Text className="text-sm font-semibold text-foreground">
                {ebook.fileType.toUpperCase()}
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-sm text-muted">Publicado:</Text>
              <Text className="text-sm font-semibold text-foreground">
                {new Date(ebook.createdAt).toLocaleDateString("pt-BR")}
              </Text>
            </View>
          </View>

          {/* Price and Action Button */}
          <View className="gap-3 mt-4">
            <View className="items-center">
              <Text className="text-4xl font-bold text-primary">
                R$ {(ebook.price / 100).toFixed(2)}
              </Text>
            </View>

            {hasPurchased ? (
              <TouchableOpacity
                className="bg-success py-4 rounded-lg items-center"
                onPress={() => router.push(`/reader/${ebook.id}`)}
              >
                <Text className="text-white font-semibold text-base">Ler E-book</Text>
              </TouchableOpacity>
            ) : (
              <>
                <TouchableOpacity
                  className="bg-primary py-4 rounded-lg items-center"
                  onPress={() => router.push(`/checkout/${ebook.id}`)}
                >
                  <Text className="text-white font-semibold text-base">Comprar Agora</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  className="border border-primary py-3 rounded-lg items-center"
                  onPress={handleToggleFavorite}
                >
                  <Text className="text-2xl">{isFav ? "❤️" : "🤍"}</Text>
                </TouchableOpacity>
              </>
            )}

            {/* Action Buttons */}
            <View className="flex-row gap-2 mt-4">
              <TouchableOpacity
                className="flex-1 bg-surface border border-border py-3 rounded-lg items-center"
                onPress={() => router.push(`/reviews/${ebook.id}`)}
              >
                <Text className="text-foreground font-semibold">⭐ Avaliar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="flex-1 bg-surface border border-border py-3 rounded-lg items-center"
                onPress={() => router.push(`/share/${ebook.id}`)}
              >
                <Text className="text-foreground font-semibold">📤 Compartilhar</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Reviews Section */}
          <View className="gap-3 mt-4">
            <Text className="text-lg font-semibold text-foreground">Avaliações</Text>
            <View className="bg-surface rounded-lg p-4 border border-border gap-3">
              <View className="flex-row items-center justify-between">
                <View>
                  <Text className="font-semibold text-foreground">João Silva</Text>
                  <Text className="text-xs text-muted mt-1">⭐⭐⭐⭐⭐</Text>
                </View>
              </View>
              <Text className="text-sm text-muted">
                Excelente livro! Muito bem escrito e fácil de entender. Recomendo!
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
