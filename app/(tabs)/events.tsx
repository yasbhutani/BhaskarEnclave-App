import { useEffect, useMemo, useState } from "react";
import { Alert, FlatList, Modal, StyleSheet, Text, View } from "react-native";
import { AppButton } from "../../src/components/AppButton";
import { Header } from "../../src/components/Header";
import { TextInputField } from "../../src/components/TextInputField";
import { useAuth } from "../../src/context/AuthContext";
import { initialEvents } from "../../src/data/demoData";
import { api } from "../../src/services/api";
import { colors } from "../../src/theme/colors";

type SocietyEvent = {
  _id?: string;
  id?: string;
  title: string;
  date: string;
  time?: string;
  description: string;
};

export default function EventsScreen() {
  const { isAdmin } = useAuth();

  const [events, setEvents] = useState<SocietyEvent[]>(initialEvents);
  const [modalVisible, setModalVisible] = useState(false);

  const [form, setForm] = useState({
    title: "",
    date: "",
    time: "",
    description: "",
  });

  const fetchEvents = async () => {
    try {
      const res = await api.get("/api/events");
      setEvents(res.data || []);
    } catch (err) {
      Alert.alert("Error", "Failed to load events");
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const upcomingEvents = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return events
      .filter((event) => new Date(event.date) >= today)
      .sort((a, b) => +new Date(a.date) - +new Date(b.date));
  }, [events]);

  const previousEvents = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return events
      .filter((event) => new Date(event.date) < today)
      .sort((a, b) => +new Date(b.date) - +new Date(a.date));
  }, [events]);

  const getEventId = (event: SocietyEvent) => {
    return (
      event._id ||
      event.id ||
      `${event.title}-${event.date}-${event.time || ""}`
    );
  };

  const handleCreate = async () => {
    if (
      !form.title.trim() ||
      !form.date.trim() ||
      !form.time.trim() ||
      !form.description.trim()
    ) {
      Alert.alert(
        "Missing details",
        "Please enter event title, date, time and description.",
      );
      return;
    }

    try {
      await api.post("/api/event", {
        title: form.title.trim(),
        date: form.date.trim(),
        time: form.time.trim(),
        description: form.description.trim(),
      });

      setForm({
        title: "",
        date: "",
        time: "",
        description: "",
      });

      setModalVisible(false);
      fetchEvents();
    } catch (err: any) {
      console.log("Create event error:", err.response?.data || err.message);

      Alert.alert(
        "Error",
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Failed to create event",
      );
    }
  };

  const handleDelete = async (event: SocietyEvent) => {
    const eventId = event._id;

    if (!eventId) {
      Alert.alert(
        "Cannot delete",
        "This is a demo/local event. Only events saved in MongoDB can be deleted.",
      );
      return;
    }

    try {
      await api.delete(`/api/event/${eventId}`);

      setEvents((prevEvents) =>
        prevEvents.filter((item) => item._id !== eventId),
      );

      fetchEvents();
    } catch (err: any) {
      console.log("Delete event error:", err.response?.data || err.message);

      Alert.alert(
        "Error",
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Failed to delete event",
      );
    }
  };

  const sections = [
    { title: "Upcoming Events", data: upcomingEvents },
    { title: "Previous Events", data: previousEvents },
  ];

  return (
    <View style={styles.screen}>
      <FlatList
        contentContainerStyle={styles.content}
        data={sections}
        keyExtractor={(section) => section.title}
        ListHeaderComponent={
          <>
            <Header
              title="Events"
              subtitle="Society functions, meetings and celebrations."
            />

            {isAdmin && (
              <View style={styles.action}>
                <AppButton
                  title="Create Event"
                  onPress={() => setModalVisible(true)}
                />
              </View>
            )}
          </>
        }
        renderItem={({ item: section }) => (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>

            {section.data.length === 0 ? (
              <Text style={styles.empty}>No events found.</Text>
            ) : (
              section.data.map((event) => {
                const eventId = getEventId(event);

                return (
                  <View key={eventId} style={styles.eventCard}>
                    <Text style={styles.eventDate}>
                      {new Date(event.date).toDateString()}
                    </Text>

                    {event.time ? (
                      <Text style={styles.eventDate}>{event.time}</Text>
                    ) : null}

                    <Text style={styles.eventTitle}>{event.title}</Text>

                    <Text style={styles.eventDesc}>
                      {event.description || "No description added."}
                    </Text>

                    {isAdmin && (
                      <AppButton
                        title="Delete"
                        variant="danger"
                        onPress={() => handleDelete(event)}
                      />
                    )}
                  </View>
                );
              })
            )}
          </View>
        )}
      />

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Create Event</Text>

            <TextInputField
              label="Title"
              value={form.title}
              onChangeText={(v) => setForm((p) => ({ ...p, title: v }))}
            />

            <TextInputField
              label="Date"
              value={form.date}
              onChangeText={(v) => setForm((p) => ({ ...p, date: v }))}
              placeholder="2026-05-30"
            />

            <TextInputField
              label="Time"
              value={form.time}
              onChangeText={(v) => setForm((p) => ({ ...p, time: v }))}
              placeholder="07:30 PM"
            />

            <TextInputField
              label="Description"
              value={form.description}
              onChangeText={(v) => setForm((p) => ({ ...p, description: v }))}
              multiline
              numberOfLines={4}
            />

            <View style={styles.modalButtons}>
              <AppButton
                title="Cancel"
                variant="outline"
                onPress={() => setModalVisible(false)}
              />

              <AppButton title="Create Event" onPress={handleCreate} />
            </View>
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

  section: {
    marginTop: 20,
  },

  sectionTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: "900",
  },

  empty: {
    color: colors.muted,
    marginTop: 12,
  },

  eventCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    marginTop: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },

  eventDate: {
    color: colors.primary,
    fontWeight: "800",
  },

  eventTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },

  eventDesc: {
    color: colors.muted,
    lineHeight: 20,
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
