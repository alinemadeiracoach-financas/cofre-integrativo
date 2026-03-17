import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { trpc } from "@/lib/trpc";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";

export default function ReadingListDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const colors = useColors();
  const listId = typeof id === "string" ? parseInt(id, 10) : 0;

  const listItemsQuery = trpc.readingLists.getItems.useQuery(
    { listId },
    { enabled: listId > 0 }
  );
  const removeItemMutation = trpc.readingLists.removeItem.useMutation();

  const handleRemoveItem = async (ebookId: number) => {
    try {
      await removeItemMutation.mutateAsync({
        listId,
        ebookId,
      });
      listItemsQuery.refetch();
    } catch (error) {
      console.error(error);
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
            <Text className="text-2xl font-bold text-foreground">Detalhes da Lista</Text>
          </View>

          {/* Items */}
          {listItemsQuery.isLoading ? (
            <ActivityIndicator size="large" color={colors.primary} />
          ) : listItemsQuery.data && listItemsQuery.data.length > 0 ? (
            <View className="gap-3">
              {listItemsQuery.data.map((item: any) => (
                <View
                  key={item.id}
                  className="bg-surface border border-border rounded-lg p-4 flex-row items-center justify-between"
                >
                  <View className="flex-1">
                    <Text className="text-base font-semibold text-foreground">
                      E-book {item.ebookId}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleRemoveItem(item.ebookId)}
                    className="p-2"
                  >
                    <Text className="text-lg">✕</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          ) : (
            <View className="items-center gap-2 py-8">
              <Text className="text-2xl">📚</Text>
              <Text className="text-foreground font-semibold">Lista vazia</Text>
              <Text className="text-sm text-muted text-center">
                Adicione e-books a esta lista
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
