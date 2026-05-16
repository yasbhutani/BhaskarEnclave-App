import { useEffect, useMemo, useState } from "react";
import { Alert, FlatList, Modal, StyleSheet, Text, View } from "react-native";
import { AppButton } from "../../src/components/AppButton";
import { Header } from "../../src/components/Header";
import { TextInputField } from "../../src/components/TextInputField";
import { useAuth } from "../../src/context/AuthContext";
import { initialNotices } from "../../src/data/demoData";
import { api } from "../../src/services/api";
import { colors } from "../../src/theme/colors";
import { Redirect } from "expo-router";

export default function NoticesScreen() {
  const { isAdmin, user } = useAuth();

  const [notices, setNotices] = useState(initialNotices);

  
  const [modalVisible, setModalVisible] = useState(false);

  const [form, setForm] = useState({
    title: "",
    message: "",
  });

  if (!user) {
    return <Redirect href="/login" />;
  }

  const fetchNotices = async () => {
    try {
      const res = await api.get("/api/notices");
      setNotices(res.data || []);
    } catch (err) {
      Alert.alert("Error", "Failed to load notices");
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  const sortedNotices = useMemo(
    () =>
      [...notices].sort(
        (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt),
      ),
    [notices],
  );

  const handleCreate = async () => {
    if (!form.title.trim() || !form.message.trim()) {
      Alert.alert("Missing details", "Please enter notice title and message.");
      return;
    }

    try {
      await api.post("/api/send-notice", {
        title: form.title.trim(),
        message: form.message.trim(),
      });

      setForm({
        title: "",
        message: "",
      });

      setModalVisible(false);
      fetchNotices();
    } catch (err) {
      console.log("Create notice error:", err.response?.data || err.message);

      Alert.alert(
        "Error",
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Failed to create notice",
      );
    }
  };

  const isNew = (date) => {
    const diff = Date.now() - new Date(date).getTime();
    return diff <= 24 * 60 * 60 * 1000;
  };

  const getNoticeId = (item) => {
    return item._id || item.id || `${item.title}-${item.createdAt}`;
  };

  return (
    <View style={styles.screen}>
      <FlatList
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <>
            <Header
              title="Notices"
              subtitle="Latest society notices and announcements."
            />

            {isAdmin && (
              <View style={styles.action}>
                <AppButton
                  title="Create Notice"
                  onPress={() => setModalVisible(true)}
                />
              </View>
            )}
          </>
        }
        data={sortedNotices}
        keyExtractor={(item) => getNoticeId(item)}
        renderItem={({ item }) => (
          <View style={styles.noticeCard}>
            <View style={styles.noticeHeader}>
              <Text style={styles.noticeDate}>
                {new Date(item.createdAt).toLocaleString()}
              </Text>

              {isNew(item.createdAt) && <Text style={styles.badge}>NEW</Text>}
            </View>

            <Text style={styles.noticeTitle}>{item.title}</Text>

            <Text style={styles.noticeText}>
              {item.message || "No message added."}
            </Text>
          </View>
        )}
      />

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Create Notice</Text>

            <TextInputField
              label="Notice Title"
              value={form.title}
              onChangeText={(v) => setForm((p) => ({ ...p, title: v }))}
              placeholder="Enter notice title"
            />

            <TextInputField
              label="Notice Message"
              value={form.message}
              onChangeText={(v) => setForm((p) => ({ ...p, message: v }))}
              multiline
              numberOfLines={5}
              placeholder="Write society notice..."
            />

            <View style={styles.modalButtons}>
              <AppButton
                title="Cancel"
                variant="outline"
                onPress={() => setModalVisible(false)}
              />

              <AppButton title="Send Notice" onPress={handleCreate} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },

  content: { padding: 20, paddingBottom: 40 },

  action: { marginTop: 18 },

  noticeCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    marginTop: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },

  noticeHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },

  noticeDate: {
    color: colors.muted,
    fontSize: 12,
  },

  badge: {
    backgroundColor: "#dcfce7",
    color: "#166534",
    fontSize: 11,
    fontWeight: "900",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },

  noticeTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "900",
    marginBottom: 6,
  },

  noticeText: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,0.45)",
    justifyContent: "flex-end",
  },

  modalCard: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    gap: 14,
  },

  modalTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "900",
  },

  modalButtons: {
    gap: 10,
  },
});
