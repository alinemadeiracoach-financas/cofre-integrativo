import { ScrollView, Text, View, TouchableOpacity, FlatList, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { LanguageSelectorButton } from "@/components/language-selector-button";
import { useTranslate } from "@/hooks/use-translation";

export default function HomeScreen() {
  const router = useRouter();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const colors = useColors();
  const { data: myEbooks, isLoading: ebooksLoading } = trpc.ebooks.myEbooks.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const { data: favorites, isLoading: favoritesLoading } = trpc.favorites.list.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const { data: allEbooks } = trpc.ebooks.list.useQuery(undefined, {
    enabled: isAuthenticated && (favorites?.length || 0) > 0,
  });

  const favoriteEbooks = allEbooks?.filter((ebook: any) =>
    favorites?.some((fav: any) => fav.ebookId === ebook.id)
  ) || [];

  if (authLoading) {
    return (
      <ScreenContainer className="flex items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  if (!isAuthenticated) {
    return (
      <ScreenContainer className="flex items-center justify-center p-6">
        <View className="gap-6 items-center">
          <Text className="text-3xl font-bold text-foreground text-center">
            Bem-vindo ao E-book Reader
          </Text>
          <Text className="text-base text-muted text-center">
            Faça login para acessar sua biblioteca de e-books
          </Text>
            <TouchableOpacity
              className="bg-primary px-8 py-3 rounded-full"
              onPress={() => router.push("/(tabs)/store")}
          >
            <Text className="text-white font-semibold text-center">Entrar</Text>
          </TouchableOpacity>
        </View>
      </ScreenContainer>
    );
  }

  const { t } = useTranslate();

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-6">
          {/* Header with Language Selector */}
          <View className="gap-3">
            <View className="flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-3xl font-bold text-foreground">
                  {t('home.greeting', `Olá, ${user?.name || 'Leitor'}`)}
                </Text>
                <Text className="text-base text-muted mt-1">{t('home.subtitle', 'Sua biblioteca de e-books')}</Text>
              </View>
              <LanguageSelectorButton compact={true} />
            </View>
          </View>

          {/* Favorites Section */}
          {favoriteEbooks.length > 0 && (
            <View className="gap-3">
              <Text className="text-xl font-semibold text-foreground">{t('home.favorites', 'Favoritos')}</Text>
              <FlatList
                data={favoriteEbooks}
                keyExtractor={(item) => item.id.toString()}
                horizontal
                scrollEnabled={true}
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    className="bg-surface rounded-lg p-3 mr-3 border border-border w-32"
                    onPress={() => router.push(`/ebook-details/${item.id}`)}
                  >
                    <View className="w-full h-20 bg-primary rounded-lg items-center justify-center mb-2">
                      <Text className="text-3xl">📖</Text>
                    </View>
                    <Text className="text-sm font-semibold text-foreground truncate">{item.title}</Text>
                    <Text className="text-xs text-muted truncate">{item.author}</Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          )}

          {/* My E-books Section */}
          <View className="gap-3">
            <View className="flex-row items-center justify-between">
              <Text className="text-xl font-semibold text-foreground">Meus E-books</Text>
              <TouchableOpacity onPress={() => router.push("/(tabs)/store")}>
                <Text className="text-primary font-semibold">Ver Loja</Text>
              </TouchableOpacity>
            </View>

            {ebooksLoading ? (
              <ActivityIndicator size="large" color={colors.primary} />
            ) : myEbooks && myEbooks.length > 0 ? (
              <FlatList
                data={myEbooks}
                keyExtractor={(item) => item.id.toString()}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    className="bg-surface rounded-lg p-4 mb-3 border border-border"
                    onPress={() => router.push(`/reader/${item.id}`)}
                  >
                    <Text className="text-lg font-semibold text-foreground">{item.title}</Text>
                    <Text className="text-sm text-muted mt-1">{item.author}</Text>
                    <View className="mt-3 h-1 bg-border rounded-full overflow-hidden">
                      <View
                        className="h-full bg-primary"
                        style={{ width: "45%" }}
                      />
                    </View>
                    <Text className="text-xs text-muted mt-2">45% lido</Text>
                  </TouchableOpacity>
                )}
              />
            ) : (
              <View className="bg-surface rounded-lg p-6 items-center gap-3 border border-border">
                <Text className="text-base text-muted text-center">
                  Você ainda não tem e-books. Visite a loja para começar!
                </Text>
                <TouchableOpacity
                  className="bg-primary px-6 py-2 rounded-full"
                  onPress={() => router.push("/(tabs)/store")}
                >
                  <Text className="text-white font-semibold">Ir para Loja</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
