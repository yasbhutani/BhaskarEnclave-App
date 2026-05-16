import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { AppButton } from "../../src/components/AppButton";
import { Header } from "../../src/components/Header";
import { TextInputField } from "../../src/components/TextInputField";
import { useAuth } from "../../src/context/AuthContext";
import { api } from "../../src/services/api";
import { colors } from "../../src/theme/colors";

type Member = {
  id: string;
  _id?: string;
  name: string;
  email: string;
  contactNumber?: string;
  flatNumber?: string;
  occupation?: string;
  age?: string | number;
  role?: "admin" | "member";
};

const emptyForm = {
  name: "",
  email: "",
  password: "",
  contactNumber: "",
  flatNumber: "",
  occupation: "",
  age: "",
};

export default function MembersScreen() {
  const { isAdmin, user } = useAuth();

  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [form, setForm] = useState(emptyForm);

  const formatMember = (user: any): Member => ({
    ...user,
    id: String(user._id || user.id),
  });

  const fetchMembers = async () => {
    try {
      setLoading(true);

      const res = await api.get("/api/members", {
        params: {
          page: 1,
          limit: 100,
        },
      });

      const users = res.data?.data || [];

      setMembers(users.map(formatMember));
    } catch (err: any) {
      console.log("Fetch members error:", err?.response?.data || err.message);

      Alert.alert(
        "Error",
        err?.response?.data?.error || "Failed to load members",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchMembers();
    }
  }, [isAdmin]);

  if (!user) {
    return <Redirect href="/login" />;
  }

  if (!isAdmin) {
    return <Redirect href="/(tabs)/dashboard" />;
  }

  const openCreate = () => {
    setEditingMember(null);
    setForm(emptyForm);
    setModalVisible(true);
  };

  const openEdit = (member: Member) => {
    setEditingMember(member);

    setForm({
      name: member.name || "",
      email: member.email || "",
      password: "",
      contactNumber: member.contactNumber || "",
      flatNumber: member.flatNumber || "",
      occupation: member.occupation || "",
      age: member.age ? String(member.age) : "",
    });

    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.email.trim()) {
      Alert.alert("Missing details", "Name and email are required.");
      return;
    }

    if (!editingMember && !form.password.trim()) {
      Alert.alert("Missing password", "Password is required for new member.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        contactNumber: form.contactNumber.trim(),
        flatNumber: form.flatNumber.trim(),
        occupation: form.occupation.trim(),
        age: form.age ? Number(form.age) : undefined,
      };

      if (editingMember) {
        await api.put(`/api/member/${editingMember.id}`, payload);
      } else {
        await api.post("/api/member", {
          ...payload,
          password: form.password,
        });
      }

      setModalVisible(false);
      setEditingMember(null);
      setForm(emptyForm);
      fetchMembers();
    } catch (err: any) {
      Alert.alert(
        "Error",
        err?.response?.data?.error || "Failed to save member",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (member: Member) => {
    const memberId = String(member._id || member.id || "");

    if (!memberId) {
      Alert.alert("Error", "Member id not found.");
      return;
    }

    const deleteMember = async () => {
      try {
        const res = await api.delete(`/api/member/${memberId}`);

        setMembers((prev) =>
          prev.filter((item) => {
            const id = String(item._id || item.id || "");
            return id !== memberId;
          }),
        );

        Alert.alert("Deleted", "Member deleted successfully.");

        // Optional: refresh from backend also
        fetchMembers();
      } catch (err: any) {
        Alert.alert(
          "Error",
          err?.response?.data?.error ||
            err?.response?.data?.message ||
            "Failed to delete member",
        );
      }
    };

    if (Platform.OS === "web") {
      const confirmed = window.confirm(
        `Are you sure you want to delete ${member.name}?`,
      );

      if (confirmed) {
        await deleteMember();
      }

      return;
    }

    Alert.alert(
      "Delete member",
      `Are you sure you want to delete ${member.name}?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: deleteMember,
        },
      ],
    );
  };

  return (
    <View style={styles.screen}>
      <FlatList
        data={members}
        keyExtractor={(item) => item.id}
        refreshing={loading}
        onRefresh={fetchMembers}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <>
            <Header
              title="Members"
              subtitle="Create, view, edit and delete society members."
            />

            <View style={styles.action}>
              <AppButton title="Create Member" onPress={openCreate} />
            </View>
          </>
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {loading ? "Loading members..." : "No members found."}
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.memberCard}>
            <View style={styles.memberHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.memberName}>{item.name}</Text>
                <Text style={styles.memberEmail}>{item.email}</Text>
              </View>

              <Text style={styles.roleBadge}>
                {(item.role || "member").toUpperCase()}
              </Text>
            </View>

            <Text style={styles.meta}>Flat: {item.flatNumber || "-"}</Text>
            <Text style={styles.meta}>
              Contact: {item.contactNumber || "-"}
            </Text>
            <Text style={styles.meta}>Age: {item.age || "-"}</Text>
            <Text style={styles.meta}>
              Occupation: {item.occupation || "-"}
            </Text>

            <View style={styles.buttonGroup}>
              <AppButton
                title="Edit Member"
                variant="outline"
                onPress={() => openEdit(item)}
              />

              <AppButton
                title="Delete Member"
                variant="danger"
                onPress={() => handleDelete(item)}
              />
            </View>
          </View>
        )}
      />

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>
                {editingMember ? "Edit Member" : "Create Member"}
              </Text>

              <View style={styles.form}>
                <TextInputField
                  label="Name"
                  value={form.name}
                  onChangeText={(value) =>
                    setForm((prev) => ({ ...prev, name: value }))
                  }
                />

                <TextInputField
                  label="Email"
                  value={form.email}
                  onChangeText={(value) =>
                    setForm((prev) => ({ ...prev, email: value }))
                  }
                  autoCapitalize="none"
                  keyboardType="email-address"
                />

                {!editingMember && (
                  <TextInputField
                    label="Password"
                    value={form.password}
                    onChangeText={(value) =>
                      setForm((prev) => ({ ...prev, password: value }))
                    }
                    secureTextEntry
                  />
                )}

                <TextInputField
                  label="Contact Number"
                  value={form.contactNumber}
                  onChangeText={(value) =>
                    setForm((prev) => ({ ...prev, contactNumber: value }))
                  }
                  keyboardType="phone-pad"
                />

                <TextInputField
                  label="Flat Number"
                  value={form.flatNumber}
                  onChangeText={(value) =>
                    setForm((prev) => ({ ...prev, flatNumber: value }))
                  }
                />

                <TextInputField
                  label="Age"
                  value={form.age}
                  onChangeText={(value) =>
                    setForm((prev) => ({ ...prev, age: value }))
                  }
                  keyboardType="number-pad"
                />

                <TextInputField
                  label="Occupation"
                  value={form.occupation}
                  onChangeText={(value) =>
                    setForm((prev) => ({ ...prev, occupation: value }))
                  }
                />

                <View style={styles.modalButtons}>
                  <AppButton
                    title="Cancel"
                    variant="outline"
                    onPress={() => {
                      setModalVisible(false);
                      setEditingMember(null);
                      setForm(emptyForm);
                    }}
                  />

                  <AppButton
                    title={editingMember ? "Save Changes" : "Create Member"}
                    onPress={handleSave}
                    loading={saving}
                  />
                </View>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  action: {
    marginTop: 18,
  },
  emptyText: {
    color: colors.muted,
    textAlign: "center",
    marginTop: 24,
  },
  memberCard: {
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 16,
    marginTop: 14,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  memberHeader: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  memberName: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  memberEmail: {
    color: colors.muted,
    marginTop: 3,
  },
  roleBadge: {
    backgroundColor: colors.soft,
    color: colors.primary,
    fontSize: 11,
    fontWeight: "900",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  meta: {
    color: colors.muted,
  },
  buttonGroup: {
    gap: 10,
    marginTop: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.45)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    maxHeight: "92%",
  },
  modalTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "900",
  },
  form: {
    gap: 12,
    marginTop: 16,
  },
  modalButtons: {
    gap: 10,
    marginTop: 4,
  },
});
