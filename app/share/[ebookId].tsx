import { useLocalSearchParams, useRouter } from "expo-router";
import { trpc } from "@/lib/trpc";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Share } from "react-native";
import * as Linking from "expo-linking";

export default function ShareScreen() {
  const router = useRouter();
  const { ebookId } = useLocalSearchParams();
  const colors = useColors();

  const ebookIdNum = typeof ebookId === "string" ? parseInt(ebookId, 10) : 0;

  const { data: ebook, isLoading: ebookLoading } = trpc.ebooks.getById.useQuery({
    id: ebookIdNum,
  });

  const shareLink = `https://ebook-reader.app/ebook/${ebookIdNum}`;

  const handleShare = async (platform: string) => {
    const message = `Confira este e-book: "${ebook?.title}" por ${ebook?.author}!\n\n${ebook?.description}\n\n${shareLink}`;

    try {
      switch (platform) {
        case "whatsapp":
          await Linking.openURL(
            `whatsapp://send?text=${encodeURIComponent(message)}`
          );
          break;
        case "facebook":
          await Linking.openURL(
            `fb://share/?href=${encodeURIComponent(shareLink)}`
          );
          break;
        case "twitter":
          await Linking.openURL(
            `twitter://post?message=${encodeURIComponent(`Recomendo este e-book: "${ebook?.title}" por ${ebook?.author}\n\n${shareLink}`)}`
          );
          break;
        case "email":
          await Linking.openURL(
            `mailto:?subject=Recomendação de E-book: ${ebook?.title}&body=${encodeURIComponent(message)}`
          );
          break;
        case "copy":
          await Share.share({
            message,
            title: `Compartilhe: ${ebook?.title}`,
          });
          break;
      }
    } catch (error) {
      console.error(error);
    }
  };

  if (ebookLoading) {
    return (
      <ScreenContainer className="flex items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  if (!ebook) {
    return (
      <ScreenContainer className="flex items-center justify-center">
        <Text className="text-foreground">E-book não encontrado</Text>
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
              <Text className="text-2xl">←</Text>
            </TouchableOpacity>
            <Text className="text-2xl font-bold text-foreground flex-1">Compartilhar</Text>
          </View>

          {/* E-book Preview */}
          <View className="bg-surface rounded-lg p-4 border border-border gap-3">
            <View className="w-full h-32 bg-primary rounded-lg items-center justify-center">
              <Text className="text-5xl">📖</Text>
            </View>
            <Text className="text-lg font-semibold text-foreground">{ebook.title}</Text>
            <Text className="text-sm text-muted">{ebook.author}</Text>
            <Text className="text-xs text-muted line-clamp-2">{ebook.description}</Text>
          </View>

          {/* Share Options */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Compartilhar em:</Text>

            {/* WhatsApp */}
            <TouchableOpacity
              className="bg-surface border border-border rounded-lg p-4 flex-row items-center gap-3"
              onPress={() => handleShare("whatsapp")}
            >
              <Text className="text-3xl">💬</Text>
              <View className="flex-1">
                <Text className="text-foreground font-semibold">WhatsApp</Text>
                <Text className="text-xs text-muted">Enviar para contatos</Text>
              </View>
              <Text className="text-lg">→</Text>
            </TouchableOpacity>

            {/* Facebook */}
            <TouchableOpacity
              className="bg-surface border border-border rounded-lg p-4 flex-row items-center gap-3"
              onPress={() => handleShare("facebook")}
            >
              <Text className="text-3xl">👥</Text>
              <View className="flex-1">
                <Text className="text-foreground font-semibold">Facebook</Text>
                <Text className="text-xs text-muted">Compartilhar na timeline</Text>
              </View>
              <Text className="text-lg">→</Text>
            </TouchableOpacity>

            {/* Twitter */}
            <TouchableOpacity
              className="bg-surface border border-border rounded-lg p-4 flex-row items-center gap-3"
              onPress={() => handleShare("twitter")}
            >
              <Text className="text-3xl">🐦</Text>
              <View className="flex-1">
                <Text className="text-foreground font-semibold">Twitter</Text>
                <Text className="text-xs text-muted">Tweetar recomendação</Text>
              </View>
              <Text className="text-lg">→</Text>
            </TouchableOpacity>

            {/* Email */}
            <TouchableOpacity
              className="bg-surface border border-border rounded-lg p-4 flex-row items-center gap-3"
              onPress={() => handleShare("email")}
            >
              <Text className="text-3xl">✉️</Text>
              <View className="flex-1">
                <Text className="text-foreground font-semibold">Email</Text>
                <Text className="text-xs text-muted">Enviar por e-mail</Text>
              </View>
              <Text className="text-lg">→</Text>
            </TouchableOpacity>

            {/* Copy Link */}
            <TouchableOpacity
              className="bg-surface border border-border rounded-lg p-4 flex-row items-center gap-3"
              onPress={() => handleShare("copy")}
            >
              <Text className="text-3xl">🔗</Text>
              <View className="flex-1">
                <Text className="text-foreground font-semibold">Copiar Link</Text>
                <Text className="text-xs text-muted">{shareLink}</Text>
              </View>
              <Text className="text-lg">→</Text>
            </TouchableOpacity>
          </View>

          {/* Share Link */}
          <View className="bg-surface rounded-lg p-4 border border-border gap-2">
            <Text className="text-sm text-muted">Link de Compartilhamento:</Text>
            <Text className="text-sm font-mono text-foreground break-words">{shareLink}</Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
