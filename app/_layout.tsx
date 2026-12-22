import { useEffect } from "react";
import { Stack } from "expo-router";
import { useAuthStore } from "@/store/auth";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, retry: 1 } },
});

export default function RootLayout() {
  const hydrate = useAuthStore((s) => s.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <QueryClientProvider client={queryClient}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)/login" options={{ presentation: "modal" }} />
        <Stack.Screen name="(auth)/register" options={{ presentation: "modal" }} />
        <Stack.Screen name="business/[slug]" options={{ headerShown: true, title: "" }} />
        <Stack.Screen name="enquiry/[businessId]" options={{ headerShown: true, title: "Send Enquiry", presentation: "modal" }} />
        <Stack.Screen name="dashboard/enquiries" options={{ headerShown: true, title: "Enquiries", headerTintColor: "#16a34a" }} />
        <Stack.Screen name="dashboard/products" options={{ headerShown: true, title: "My Products", headerTintColor: "#16a34a" }} />
        <Stack.Screen name="dashboard/orders" options={{ headerShown: true, title: "Orders", headerTintColor: "#16a34a" }} />
        <Stack.Screen name="dashboard/business" options={{ headerShown: true, title: "My Business", headerTintColor: "#16a34a" }} />
        <Stack.Screen name="product/[slug]" options={{ headerShown: true, title: "", headerBackTitle: "Back", headerTintColor: "#16a34a" }} />
      </Stack>
    </QueryClientProvider>
  );
}
