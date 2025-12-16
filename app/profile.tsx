import { Feather, Ionicons, MaterialIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
    Image,
    Keyboard,
    KeyboardAvoidingView,
    Modal,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from "react-native";

const AVATAR_SIZE = 104;
const CARD_BG = "#FFFFFF";
const DARK = "#143B28";
const ACCENT = "#18B949";
const SECONDARY = "#E8F5EC";

export default function Profile() {
  const router = useRouter();

  const [menuVisible, setMenuVisible] = useState(false);
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [avatar, setAvatar] = useState("");

  const username = useMemo(
    () => (fullName.trim() ? fullName.trim().split(" ")[0] : "Username"),
    [fullName]
  );
  const initial = useMemo(() => (username?.[0] || "A").toUpperCase(), [username]);
  const hasChanges = fullName || email || phone || password || avatar;

  const handleEditAvatar = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.6,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      setAvatar(result.assets[0].uri);
    }
  };

  const onSave = () => {
    if (!editing || !hasChanges) return;
    // TODO: save to your backend here
    setEditing(false);
    Keyboard.dismiss();
  };

  const onLogout = () => {
    setMenuVisible(false);
    router.replace("/login-type");
  };

  return (
    <LinearGradient colors={[ACCENT, "#1D492D"]} style={styles.bg}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.header}>Profile</Text>
        <TouchableOpacity onPress={() => setMenuVisible(true)}>
          <Feather name="menu" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.container}>
            {/* Avatar Section */}
            <View style={styles.avatarSection}>
              <View style={styles.avatarShadow}>
                {avatar ? (
                  <Image source={{ uri: avatar }} style={styles.avatarImage} />
                ) : (
                  <View style={styles.avatarFallback}>
                    <Text style={styles.avatarLetter}>{initial}</Text>
                  </View>
                )}
                <TouchableOpacity
                  style={styles.avatarEditBtn}
                  onPress={editing ? handleEditAvatar : undefined}
                >
                  <Feather name="camera" size={18} color="#fff" />
                </TouchableOpacity>
              </View>
              <Text style={styles.hello}>Hello!</Text>
              <Text style={styles.username}>{username}</Text>
              <Text style={styles.bio}>Short Bio</Text>
            </View>

            {/* Card with profile info */}
            <View style={styles.card}>
              <ProfileRow
                icon="user"
                label="Full Name"
                value={fullName}
                onChangeText={setFullName}
                editable={editing}
              />
              <ProfileRow
                icon="mail"
                label="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                editable={editing}
              />
              <ProfileRow
                icon="phone"
                label="Phone"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                editable={editing}
              />
              <ProfileRow
                icon="lock"
                label="Password"
                value={password}
                onChangeText={setPassword}
                editable={editing}
                secureTextEntry
              />

              {/* Action Buttons */}
              <View style={styles.buttonBar}>
                {editing ? (
                  <>
                    <TouchableOpacity
                      style={[
                        styles.saveBtn,
                        !(editing && hasChanges) && styles.saveBtnDisabled,
                      ]}
                      onPress={onSave}
                      activeOpacity={editing && hasChanges ? 0.8 : 1}
                    >
                      <Text
                        style={[
                          styles.saveText,
                          !(editing && hasChanges) && styles.saveTextDisabled,
                        ]}
                      >
                        Save
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.cancelBtn}
                      onPress={() => setEditing(false)}
                    >
                      <Text style={styles.cancelText}>Cancel</Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <TouchableOpacity style={styles.editBtn} onPress={() => setEditing(true)}>
                    <Feather name="edit-2" size={16} color={ACCENT} />
                    <Text style={styles.editText}>Edit</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>

      {/* MENU SHEET */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={menuVisible}
        onRequestClose={() => setMenuVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setMenuVisible(false)}>
          <View style={styles.menuOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.menuSheet}>
                <View style={styles.menuUserRow}>
                  {avatar ? (
                    <Image source={{ uri: avatar }} style={styles.menuAvatar} />
                  ) : (
                    <View style={styles.menuAvatarFallback}>
                      <Text style={styles.menuAvatarLetter}>{initial}</Text>
                    </View>
                  )}
                  <Text style={styles.menuName}>{username}</Text>
                </View>
                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={() => {
                    setMenuVisible(false);
                    router.push("/dashboard");
                  }}
                >
                  <Ionicons name="grid" size={19} color={ACCENT} />
                  <Text style={styles.menuItemText}>Dashboard</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={() => {
                    setMenuVisible(false);
                    router.push("/profile");
                  }}
                >
                  <Feather name="user" size={18} color={ACCENT} />
                  <Text style={styles.menuItemText}>Profile</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.menuItem} onPress={onLogout}>
                  <MaterialIcons
                    name="logout"
                    size={19}
                    color="#e74c3c"
                    style={{ marginRight: 3 }}
                  />
                  <Text style={[styles.menuItemText, { color: "#e74c3c" }]}>Logout</Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </LinearGradient>
  );
}

// ProfileRow component
function ProfileRow({
  icon,
  label,
  value,
  onChangeText,
  editable,
  keyboardType,
  secureTextEntry,
}) {
  return (
    <View style={rowStyles.row}>
      <View style={rowStyles.iconWrap}>
        {icon === "user" && <Feather name="user" size={18} color="#18B949" />}
        {icon === "mail" && <Feather name="mail" size={17} color="#18B949" />}
        {icon === "phone" && <Feather name="phone" size={17} color="#18B949" />}
        {icon === "lock" && <Feather name="lock" size={17} color="#18B949" />}
      </View>
      <TextInput
        style={[rowStyles.input, !editable && rowStyles.inputDisabled]}
        placeholder={label}
        placeholderTextColor="#9BA3A7"
        value={value}
        onChangeText={onChangeText}
        editable={editable}
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
        autoCapitalize={icon === "mail" ? "none" : "words"}
      />
    </View>
  );
}

// --- STYLES ---

const styles = StyleSheet.create({
  bg: { flex: 1 },

  topBar: {
    paddingTop: 58,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  header: { color: "#fff", fontSize: 21, fontWeight: "900", letterSpacing: 0.3 },

  container: { flex: 1, paddingHorizontal: 10, alignItems: "center" },

  avatarSection: { alignItems: "center", marginBottom: 16, marginTop: 6 },
  avatarShadow: {
    backgroundColor: "transparent",
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    shadowColor: "#18B949",
    shadowOpacity: 0.25,
    shadowRadius: 25,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  avatarImage: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    borderWidth: 5,
    borderColor: SECONDARY,
  },
  avatarFallback: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    backgroundColor: ACCENT,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 5,
    borderColor: SECONDARY,
  },
  avatarLetter: {
    color: "#fff",
    fontSize: 45,
    fontWeight: "700",
  }, 

  avatarEditBtn: {
    position: "absolute",
    bottom: 2,
    right: 6,
    backgroundColor: "#143B28",
    borderRadius: 18,
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#fff",
    zIndex: 2,
  },
  hello: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 15,
    letterSpacing: 0.5,
    marginTop: 10,
  },
  username: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "900",
    letterSpacing: 0.6,
    textShadowColor: "rgba(20,59,40,0.17)",
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 4,
  },
  bio: {
    fontSize: 13,
    color: "#fff",
    fontWeight: "600",
    letterSpacing: 0.1,
    marginTop: 2,
    marginBottom: 6,
  },

  card: {
    width: "100%",
    maxWidth: 440,
    backgroundColor: CARD_BG,
    borderRadius: 18,
    padding: 17,
    marginTop: 4,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 13,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },

  buttonBar: { flexDirection: "row", justifyContent: "center", marginTop: 20 },
  editBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 22,
    paddingVertical: 10,
    backgroundColor: "#EAFBF0",
    borderRadius: 10,
    marginHorizontal: 6,
    shadowColor: "#000",
    shadowOpacity: 0.11,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  editText: { color: ACCENT, fontWeight: "700", fontSize: 16, marginLeft: 7 },
  saveBtn: {
    backgroundColor: ACCENT,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 26,
    marginHorizontal: 6,
    shadowColor: "#000",
    shadowOpacity: 0.11,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  saveBtnDisabled: {
    backgroundColor: "#F1F3F2",
    shadowOpacity: 0.03,
  },
  saveText: { color: "#fff", fontWeight: "900", fontSize: 16 },
  saveTextDisabled: { color: "#9BA3A7" },
  cancelBtn: {
    backgroundColor: "#F0F5F2",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 18,
    marginHorizontal: 6,
  },
  cancelText: { color: "#143B28", fontWeight: "700", fontSize: 16 },

  menuOverlay: {
    flex: 1,
    backgroundColor: "rgba(8,16,16,0.27)",
    justifyContent: "flex-end",
  },
  menuSheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingTop: 18,
    paddingBottom: 45,
    paddingHorizontal: 22,
    shadowColor: "#000",
    shadowOpacity: 0.19,
    shadowRadius: 25,
    shadowOffset: { width: 0, height: -6 },
    elevation: 30,
  },
  menuUserRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
  },
  menuAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 11,
  },
  menuAvatarFallback: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: ACCENT,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },
  menuAvatarLetter: { color: "#fff", fontWeight: "900", fontSize: 22 },
  menuName: { fontWeight: "900", fontSize: 19, color: "#18B949" },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 2,
  },
  menuItemText: {
    marginLeft: 13,
    fontSize: 17,
    color: "#143B28",
    fontWeight: "700",
  },
});

// ProfileRow styles
const rowStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 11,
  },
  iconWrap: {
    backgroundColor: "#E8F5EC",
    borderRadius: 8,
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  input: {
    flex: 1,
    backgroundColor: "#F8FDFB",
    borderRadius: 7,
    paddingVertical: 12,
    paddingHorizontal: 12,
    fontSize: 15,
    borderWidth: 1.3,
    borderColor: "#EDF7F0",
    color: "#0B3C2B",
  },
  inputDisabled: {
    backgroundColor: "#F4F6F5",
    color: "#B7C9C7",
  },
});
