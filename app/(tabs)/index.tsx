import { useRouter } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { LanguageSelectorButton } from "@/components/language-selector-button";
import { useTranslate } from "@/hooks/use-translation";
import { PremiumFadeIn, VaultOpenAnimation } from "@/components/premium-animations";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
} from "react-native";

export default function HomeScreen() {
  const router = useRouter();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const colors = useColors();
  const { t } = useTranslate();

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
      <ScreenContainer className="flex items-center justify-center bg-background">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  if (!isAuthenticated) {
    return (
      <ScreenContainer className="flex items-center justify-center p-6 bg-background">
        <VaultOpenAnimation>
          <View className="gap-8 items-center">
          {/* Premium Icon */}
          <View className="w-24 h-24 rounded-full border-2 border-primary items-center justify-center bg-surface">
            <Text className="text-6xl">🔐</Text>
          </View>
          
          {/* Title - Serifada elegante */}
          <Text className="text-5xl font-bold text-foreground text-center leading-tight">
            Cofre Integrativo
          </Text>
          
          {/* Subtitle */}
          <Text className="text-base text-muted text-center leading-relaxed max-w-xs font-light">
            {t('home.welcomeSubtitle', 'Sua biblioteca de transformação financeira, emocional e comportamental')}
          </Text>
          
          {/* CTA Button - Premium style */}
          <TouchableOpacity
            className="bg-primary px-12 py-4 rounded-full mt-6"
            onPress={() => router.push("/(tabs)/store")}
            style={{
              shadowColor: '#C6A756',
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.25,
              shadowRadius: 12,
              elevation: 8,
            }}
          >
            <Text className="text-background font-semibold text-center text-lg tracking-wide">
              {t('auth.login', 'ACESSAR')}
            </Text>
          </TouchableOpacity>
          </View>
        </VaultOpenAnimation>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-0 bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="bg-background">
        {/* Premium Header Background */}
        <View className="bg-surface pt-8 pb-8 px-6 border-b border-border">
          <View className="flex-row items-center justify-between mb-4">
            <View className="flex-1">
              <Text className="text-4xl font-bold text-foreground leading-tight">
                {t('home.greeting', `Bem-vinda, ${user?.name?.split(' ')[0] || 'Leitora'}`)}
              </Text>
              <Text className="text-sm text-muted mt-2 font-light">
                {t('home.subtitle', 'Seu espaço de transformação')}
              </Text>
            </View>
            <LanguageSelectorButton compact={true} />
          </View>
        </View>

        {/* Main Content */}
        <View className="px-6 py-8 gap-8">
          {/* Favorites Section */}
          {favoriteEbooks.length > 0 && (
            <View className="gap-4">
              <View className="flex-row items-center justify-between">
                <Text className="text-2xl font-bold text-foreground">
                  {t('home.favorites', 'Favoritos')}
                </Text>
                <Text className="text-xs text-muted font-light tracking-widest">
                  {favoriteEbooks.length} {t('home.books', 'LIVROS')}
                </Text>
              </View>
              
              <FlatList
                data={favoriteEbooks}
                keyExtractor={(item) => item.id.toString()}
                horizontal
                scrollEnabled={true}
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    className="bg-surface rounded-lg p-4 mr-4 border border-border w-40"
                    onPress={() => router.push(`/ebook-details/${item.id}`)}
                    style={{
                      shadowColor: '#0B0B0B',
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.1,
                      shadowRadius: 4,
                      elevation: 2,
                    }}
                  >
                    <View className="w-full h-24 bg-primary rounded-lg items-center justify-center mb-3">
                      <Text className="text-4xl">📖</Text>
                    </View>
                    <Text className="text-sm font-semibold text-foreground truncate">
                      {item.title}
                    </Text>
                    <Text className="text-xs text-muted truncate font-light mt-1">
                      {item.author}
                    </Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          )}

          {/* My Library Section */}
          {myEbooks && myEbooks.length > 0 && (
            <View className="gap-4">
              <View className="flex-row items-center justify-between">
                <Text className="text-2xl font-bold text-foreground">
                  {t('home.myLibrary', 'Minha Biblioteca')}
                </Text>
                <TouchableOpacity onPress={() => router.push("/(tabs)/store")}>
                  <Text className="text-xs text-primary font-semibold tracking-widest">
                    {t('home.viewAll', 'VER TUDO')}
                  </Text>
                </TouchableOpacity>
              </View>
              
              <FlatList
                data={myEbooks.slice(0, 4)}
                keyExtractor={(item) => item.id.toString()}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    className="bg-surface rounded-lg p-4 mb-3 border border-border flex-row"
                    onPress={() => router.push(`/ebook-details/${item.id}`)}
                  >
                    <View className="w-16 h-20 bg-primary rounded-lg items-center justify-center mr-4">
                      <Text className="text-2xl">📚</Text>
                    </View>
                    <View className="flex-1 justify-center">
                      <Text className="text-sm font-semibold text-foreground">
                        {item.title}
                      </Text>
                      <Text className="text-xs text-muted font-light mt-1">
                        {item.author}
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}
              />
            </View>
          )}

          {/* CTA Section */}
          {myEbooks && myEbooks.length === 0 && (
            <View className="bg-surface rounded-lg p-8 border border-border items-center gap-4">
              <Text className="text-2xl font-bold text-foreground text-center">
                {t('home.emptyLibrary', 'Sua biblioteca está vazia')}
              </Text>
              <Text className="text-sm text-muted text-center font-light">
                {t('home.exploreBooks', 'Explore nossa coleção de e-books de finanças integrativas')}
              </Text>
              <TouchableOpacity
                className="bg-primary px-8 py-3 rounded-full mt-2"
                onPress={() => router.push("/(tabs)/store")}
              >
                <Text className="text-background font-semibold text-center">
                  {t('home.exploreCTA', 'Explorar Loja')}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
