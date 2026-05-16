import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { AppButton } from "../../src/components/AppButton";
import { Header } from "../../src/components/Header";
import { useAuth } from "../../src/context/AuthContext";
import { api } from "../../src/services/api";
import { colors } from "../../src/theme/colors";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || "http://10.0.2.2:5000";

type GalleryType = "public" | "private";

type MediaItem = {
  id: string;
  _id?: string;
  url?: string;
  type?: GalleryType;
  mediaType?: "image" | "video";
  createdAt?: string;
};

type SocietyEvent = {
  id: string;
  _id?: string;
  title: string;
  date?: string;
  time?: string;
  description?: string;
  media?: MediaItem[];
};

export default function GalleryScreen() {
  const { user, isAdmin } = useAuth();

  const [events, setEvents] = useState<SocietyEvent[]>([]);
  const [selectedEventKey, setSelectedEventKey] = useState<string>("others");
  const [galleryType, setGalleryType] = useState<GalleryType>("public");

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const formatMedia = (media: any): MediaItem => ({
    ...media,
    id: String(media._id || media.id || media.url || Date.now()),
    type: media.type || "public",
    mediaType: media.mediaType || "image",
  });

  const formatEvent = (event: any): SocietyEvent => ({
    ...event,
    id: String(event._id || event.id),
    media: (event.media || []).map(formatMedia),
  });

  const fetchEvents = async () => {
    try {
      setLoading(true);

      const res = await api.get("/api/events");

      const data = Array.isArray(res.data)
        ? res.data
        : res.data?.data || res.data?.events || [];

      const formatted = data.map(formatEvent);

      setEvents(formatted);
    } catch (err: any) {
      console.log(
        "Fetch gallery events error:",
        err?.response?.data || err.message,
      );

      Alert.alert(
        "Error",
        err?.response?.data?.error || "Failed to load gallery",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const eventTabs = useMemo(() => {
    const normalEvents = events.filter((event) => event.title !== "Others");

    return [
      {
        id: "others",
        title: "Others",
      },
      ...normalEvents.map((event) => ({
        id: event.id,
        title: event.title,
      })),
    ];
  }, [events]);

  const selectedEvent = useMemo(() => {
    if (selectedEventKey === "others") {
      return events.find((event) => event.title === "Others");
    }

    return events.find((event) => event.id === selectedEventKey);
  }, [events, selectedEventKey]);

  const mediaList = useMemo(() => {
    const allMedia = selectedEvent?.media || [];

    return allMedia.filter((item) => {
      if (!user && item.type !== "public") {
        return false;
      }

      return item.type === galleryType;
    });
  }, [selectedEvent, galleryType, user]);

  const getUploadEventId = () => {
    if (selectedEventKey === "others") {
      return "others";
    }

    return selectedEventKey;
  };

  const getDeleteEventId = () => {
    return String(selectedEvent?._id || selectedEvent?.id || "");
  };

  const getMediaUrl = (media: MediaItem) => {
    const rawUrl = media.url || "";

    if (!rawUrl) return "";

    if (rawUrl.startsWith("http://") || rawUrl.startsWith("https://")) {
      return rawUrl;
    }

    if (rawUrl.startsWith("/")) {
      return `${API_BASE_URL}${rawUrl}`;
    }

    return `${API_BASE_URL}/${rawUrl}`;
  };

  const createUploadFile = async (asset: ImagePicker.ImagePickerAsset) => {
    const fileName =
      asset.fileName ||
      `event-media-${Date.now()}${asset.type === "video" ? ".mp4" : ".jpg"}`;

    const mimeType =
      asset.mimeType || (asset.type === "video" ? "video/mp4" : "image/jpeg");

    if (Platform.OS === "web") {
      const response = await fetch(asset.uri);
      const blob = await response.blob();

      return {
        file: blob,
        fileName,
      };
    }

    return {
      file: {
        uri: asset.uri,
        name: fileName,
        type: mimeType,
      } as any,
      fileName,
    };
  };

  const handleUpload = async () => {
    if (!user) {
      Alert.alert("Login required", "Please login to upload media.");
      return;
    }

    const uploadEventId = getUploadEventId();

    if (!uploadEventId) {
      Alert.alert("Select event", "Please select an event first.");
      return;
    }

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert("Permission required", "Please allow gallery permission.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      quality: 0.8,
      allowsEditing: false,
    });

    if (result.canceled) return;

    const asset = result.assets[0];

    try {
      setUploading(true);

      const { file, fileName } = await createUploadFile(asset);

      const formData = new FormData();

      if (Platform.OS === "web") {
        formData.append("file", file as Blob, fileName);
      } else {
        formData.append("file", file as any);
      }

      formData.append("type", galleryType);

      await api.post(`/api/event/${uploadEventId}/upload`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      Alert.alert("Uploaded", "Media uploaded successfully.");
      fetchEvents();
    } catch (err: any) {
      console.log("Upload media error:", err?.response?.data || err.message);

      Alert.alert(
        "Error",
        err?.response?.data?.error || "Failed to upload media",
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteMedia = (media: MediaItem) => {
    const deleteEventId = getDeleteEventId();
    const mediaId = String(media._id || media.id || "");

    if (!deleteEventId) {
      Alert.alert("Error", "Event id not found for this media.");
      return;
    }

    if (!mediaId) {
      Alert.alert("Error", "Media id not found.");
      return;
    }

    const deleteMedia = async () => {
      try {
        await api.delete(`/api/event/${deleteEventId}/media/${mediaId}`);

        Alert.alert("Deleted", "Media deleted successfully.");
        fetchEvents();
      } catch (err: any) {
        console.log("Delete media error:", err?.response?.data || err.message);

        Alert.alert(
          "Error",
          err?.response?.data?.error || "Failed to delete media",
        );
      }
    };

    if (Platform.OS === "web") {
      const confirmed = window.confirm(
        "Are you sure you want to delete this media?",
      );

      if (confirmed) {
        deleteMedia();
      }

      return;
    }

    Alert.alert("Delete media", "Are you sure you want to delete this media?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Delete",
        style: "destructive",
        onPress: deleteMedia,
      },
    ]);
  };

  const getFileExtension = (url: string, mediaType?: string) => {
    const cleanUrl = url.split("?")[0];
    const extension = cleanUrl.split(".").pop();

    if (extension && extension.length <= 5) {
      return extension;
    }

    return mediaType === "video" ? "mp4" : "jpg";
  };

  const getMimeType = (mediaType?: string, extension?: string) => {
    if (mediaType === "video") {
      return "video/mp4";
    }

    if (extension === "png") {
      return "image/png";
    }

    if (extension === "webp") {
      return "image/webp";
    }

    return "image/jpeg";
  };

  const handleDownloadMedia = async (media: MediaItem) => {
    try {
      const mediaUrl = getMediaUrl(media);

      if (!mediaUrl) {
        Alert.alert("Error", "Media URL not found.");
        return;
      }

      const extension = getFileExtension(mediaUrl, media.mediaType);
      const fileName = `bhaskar-media-${Date.now()}.${extension}`;
      const mimeType = getMimeType(media.mediaType, extension);

      // WEB DOWNLOAD
      if (Platform.OS === "web") {
        const response = await fetch(mediaUrl);

        if (!response.ok) {
          throw new Error("Failed to fetch media file");
        }

        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = fileName;
        link.style.display = "none";

        document.body.appendChild(link);
        link.click();

        document.body.removeChild(link);

        setTimeout(() => {
          URL.revokeObjectURL(blobUrl);
        }, 1000);

        return;
      }

      // DOWNLOAD FILE TO APP CACHE FIRST
      const localFileUri = `${FileSystem.cacheDirectory}${fileName}`;

      const downloadedFile = await FileSystem.downloadAsync(
        mediaUrl,
        localFileUri,
      );

      // ANDROID: USER CAN SELECT DOWNLOADS FOLDER
      if (Platform.OS === "android") {
        const permissions =
          await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();

        if (!permissions.granted) {
          Alert.alert(
            "Permission required",
            "Please select the Downloads folder to save this media.",
          );
          return;
        }

        const base64 = await FileSystem.readAsStringAsync(downloadedFile.uri, {
          encoding: FileSystem.EncodingType.Base64,
        });

        const savedFileUri =
          await FileSystem.StorageAccessFramework.createFileAsync(
            permissions.directoryUri,
            fileName,
            mimeType,
          );

        await FileSystem.StorageAccessFramework.writeAsStringAsync(
          savedFileUri,
          base64,
          {
            encoding: FileSystem.EncodingType.Base64,
          },
        );

        Alert.alert("Downloaded", "Media saved successfully.");
        return;
      }

      // IOS: SAVED INSIDE APP FILE STORAGE
      Alert.alert(
        "Downloaded",
        "Media downloaded inside app storage successfully.",
      );
    } catch (err: any) {
      console.log("Download media error:", err?.message || err);

      Alert.alert("Error", "Failed to download media.");
    }
  };

  return (
    <View style={styles.screen}>
      <FlatList
        data={mediaList}
        keyExtractor={(item) => item.id}
        numColumns={2}
        refreshing={loading}
        onRefresh={fetchEvents}
        columnWrapperStyle={mediaList.length > 1 ? styles.row : undefined}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <>
            <Header
              title="Gallery"
              subtitle="Event-wise public and private society media."
            />

            <Text style={styles.label}>Select Gallery</Text>

            <View style={styles.typeTabs}>
              <Pressable
                style={[
                  styles.typeTab,
                  galleryType === "public" && styles.activeTypeTab,
                ]}
                onPress={() => setGalleryType("public")}
              >
                <Text
                  style={[
                    styles.typeTabText,
                    galleryType === "public" && styles.activeTypeTabText,
                  ]}
                >
                  Public
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.typeTab,
                  galleryType === "private" && styles.activeTypeTab,
                  !user && styles.disabledTab,
                ]}
                disabled={!user}
                onPress={() => setGalleryType("private")}
              >
                <Text
                  style={[
                    styles.typeTabText,
                    galleryType === "private" && styles.activeTypeTabText,
                  ]}
                >
                  Private
                </Text>
              </Pressable>
            </View>

            <Text style={styles.label}>Select Event</Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.eventTabs}
            >
              {eventTabs.map((event) => (
                <Pressable
                  key={event.id}
                  style={[
                    styles.eventTab,
                    selectedEventKey === event.id && styles.activeEventTab,
                  ]}
                  onPress={() => setSelectedEventKey(event.id)}
                >
                  <Text
                    style={[
                      styles.eventTabText,
                      selectedEventKey === event.id &&
                        styles.activeEventTabText,
                    ]}
                  >
                    {event.title}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <View style={styles.selectedEventCard}>
              <Text style={styles.selectedEventTitle}>
                {selectedEventKey === "others"
                  ? "Others"
                  : selectedEvent?.title || "Selected Event"}
              </Text>

              <Text style={styles.selectedEventMeta}>
                Gallery: {galleryType.toUpperCase()}
              </Text>

              <Text style={styles.selectedEventMeta}>
                Media: {mediaList.length}
              </Text>
            </View>

            {user && (
              <View style={styles.action}>
                <AppButton
                  title="Upload Media"
                  onPress={handleUpload}
                  loading={uploading}
                />
              </View>
            )}

            {!user && (
              <Text style={styles.lockText}>
                Login to upload media and view private gallery.
              </Text>
            )}
          </>
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>No media found in this section.</Text>
        }
        renderItem={({ item }) => {
          const mediaUrl = getMediaUrl(item);
          const isImage = item.mediaType !== "video";

          return (
            <View style={styles.mediaCard}>
              {isImage ? (
                <Pressable onPress={() => setPreviewImage(mediaUrl)}>
                  <Image source={{ uri: mediaUrl }} style={styles.image} />
                </Pressable>
              ) : (
                <View style={styles.videoBox}>
                  <Text style={styles.videoText}>Video File</Text>
                  <Text style={styles.videoUrl} numberOfLines={2}>
                    {mediaUrl}
                  </Text>
                </View>
              )}

              <Text style={styles.mediaTitle} numberOfLines={1}>
                {item.mediaType === "video" ? "Video" : "Image"}
              </Text>

              <Text style={styles.mediaMeta}>
                {(item.type || "public").toUpperCase()}
              </Text>

              <AppButton
                title="Download"
                variant="outline"
                onPress={() => handleDownloadMedia(item)}
              />

              {isAdmin && (
                <AppButton
                  title="Delete"
                  variant="danger"
                  onPress={() => handleDeleteMedia(item)}
                />
              )}
            </View>
          );
        }}
      />

      <Modal visible={!!previewImage} transparent animationType="fade">
        <View style={styles.previewOverlay}>
          <Pressable
            style={styles.previewCloseArea}
            onPress={() => setPreviewImage(null)}
          />

          {!!previewImage && (
            <Image
              source={{ uri: previewImage }}
              style={styles.previewImage}
              resizeMode="contain"
            />
          )}

          <View style={styles.previewButton}>
            <AppButton
              title="Close"
              variant="outline"
              onPress={() => setPreviewImage(null)}
            />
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
  label: {
    color: colors.text,
    fontWeight: "900",
    marginTop: 18,
    marginBottom: 10,
  },
  typeTabs: {
    flexDirection: "row",
    backgroundColor: colors.soft,
    borderRadius: 18,
    padding: 4,
    gap: 4,
  },
  typeTab: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 14,
    alignItems: "center",
  },
  activeTypeTab: {
    backgroundColor: colors.primary,
  },
  disabledTab: {
    opacity: 0.5,
  },
  typeTabText: {
    color: colors.muted,
    fontWeight: "900",
  },
  activeTypeTabText: {
    color: "#fff",
  },
  eventTabs: {
    gap: 10,
    paddingRight: 20,
  },
  eventTab: {
    backgroundColor: "#fff",
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  activeEventTab: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  eventTabText: {
    color: colors.muted,
    fontWeight: "900",
  },
  activeEventTabText: {
    color: "#fff",
  },
  selectedEventCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 4,
  },
  selectedEventTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  selectedEventMeta: {
    color: colors.muted,
  },
  action: {
    marginTop: 14,
  },
  lockText: {
    color: colors.muted,
    textAlign: "center",
    marginTop: 14,
  },
  row: {
    gap: 12,
  },
  mediaCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 10,
    marginTop: 12,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  image: {
    height: 130,
    borderRadius: 14,
    backgroundColor: colors.soft,
  },
  videoBox: {
    height: 130,
    borderRadius: 14,
    backgroundColor: colors.soft,
    justifyContent: "center",
    alignItems: "center",
    padding: 10,
  },
  videoText: {
    color: colors.text,
    fontWeight: "900",
  },
  videoUrl: {
    color: colors.muted,
    fontSize: 11,
    textAlign: "center",
    marginTop: 6,
  },
  mediaTitle: {
    color: colors.text,
    fontWeight: "900",
  },
  mediaMeta: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "700",
  },
  emptyText: {
    color: colors.muted,
    textAlign: "center",
    marginTop: 20,
  },
  previewOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.92)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  previewCloseArea: {
    ...StyleSheet.absoluteFillObject,
  },
  previewImage: {
    width: "100%",
    height: "78%",
  },
  previewButton: {
    width: "100%",
    marginTop: 20,
  },
});
