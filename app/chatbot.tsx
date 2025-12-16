import { Feather, Ionicons } from "@expo/vector-icons";
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  FlatList,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from "react-native";

// --- Utility for Expo gallery picking ---
async function pickImageAsyncExpo(setImageFn) {
  let permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (permission.status !== 'granted') {
    alert("Permission to access gallery is required!");
    return;
  }
  let result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [4, 3],
    quality: 0.8,
  });
  if (!result.canceled && result.assets && result.assets[0]?.uri) {
    setImageFn(result.assets[0].uri);
  }
}

// --- Mock Data ---
const mockComments = [
  {
    id: "1",
    role: "Farmer",
    name: "Anna",
    avatar: require("../assets/images/Anna.jpg"),
    text: "Anyone know why my rice leaves are turning yellow? Posted photo below.",
    time: "2 mins ago",
    image: require("../assets/images/Farmer_Bacterial_Blight.jpg"),
    replies: [
      {
        id: "1-1",
        role: "Student",
        name: "Leo",
        avatar: require("../assets/images/Leo.jpg"),
        text: "It looks like bacterial leaf blight to me. More details?",
        time: "1 min ago",
      },
    ],
  },
];

// --- TabBar Component (unchanged) ---
function TabBar({ activeTab, setActiveTab, router }) {
  const COLOR_ACTIVE = "#22BB66";
  const COLOR_INACTIVE = "#143B28";
  return (
    <View style={tabBarStyles.tabBar}>
      {/* ...tab bar logic unchanged... */}
      <TouchableOpacity
        style={tabBarStyles.tabItem}
        onPress={() => {
          setActiveTab("chatbot");
          router.push("/chatbot");
        }}>
        <Ionicons
          name={activeTab === "chatbot" ? "chatbubble-ellipses" : "chatbubble-ellipses-outline"}
          size={22}
          color={activeTab === "chatbot" ? COLOR_ACTIVE : COLOR_INACTIVE}
        />
        <Text style={[tabBarStyles.tabLabel, activeTab === "chatbot" && { color: COLOR_ACTIVE }]}>
          Chatbot
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={tabBarStyles.tabItem}
        onPress={() => {
          setActiveTab("dashboard");
          router.push("/dashboard");
        }}>
        <Ionicons
          name="grid-outline"
          size={22}
          color={activeTab === "dashboard" ? COLOR_ACTIVE : COLOR_INACTIVE}
        />
        <Text style={[tabBarStyles.tabLabel, activeTab === "dashboard" && { color: COLOR_ACTIVE }]}>
          Dashboard
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={tabBarStyles.tabItem}
        onPress={() => {
          setActiveTab("history");
          router.push("/history");
        }}>
        <Ionicons
          name={activeTab === "history" ? "time" : "time-outline"}
          size={22}
          color={activeTab === "history" ? COLOR_ACTIVE : COLOR_INACTIVE}
        />
        <Text style={[tabBarStyles.tabLabel, activeTab === "history" && { color: COLOR_ACTIVE }]}>
          History
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={tabBarStyles.tabItem}
        onPress={() => {
          setActiveTab("profile");
          router.push("/profile");
        }}>
        <Ionicons
          name={activeTab === "profile" ? "person" : "person-outline"}
          size={22}
          color={activeTab === "profile" ? COLOR_ACTIVE : COLOR_INACTIVE}
        />
        <Text style={[tabBarStyles.tabLabel, activeTab === "profile" && { color: COLOR_ACTIVE }]}>
          Profile
        </Text>
      </TouchableOpacity>
    </View>
  );
}

// --- Comment Item ---
function CommentItem({ comment, onReply }) {
  return (
    <View style={styles.commentItem}>
      <Image source={comment.avatar} style={styles.avatar} />
      <View style={styles.commentContent}>
        <View style={styles.commentHeader}>
          <Text style={styles.commentName}>{comment.name}</Text>
          <Text style={styles.commentRoleChip}>{comment.role}</Text>
          <Text style={styles.commentTime}>{comment.time}</Text>
        </View>
        <Text style={styles.commentText}>{comment.text}</Text>
        {comment.image && (
          <Image
            source={
              typeof comment.image === "string" ? { uri: comment.image } : comment.image
            }
            style={styles.commentImage}
            resizeMode="cover"
          />
        )}
        <TouchableOpacity onPress={onReply} style={styles.replyBtn}>
          <Text style={styles.replyText}>Reply</Text>
        </TouchableOpacity>
        {comment.replies && comment.replies.length > 0 && (
          <View style={styles.replyArea}>
            {comment.replies.map((reply) => (
              <View key={reply.id} style={styles.replyItem}>
                <Image source={reply.avatar} style={styles.replyAvatar} />
                <View>
                  <Text style={styles.replyName}>
                    {reply.name} ({reply.role})
                  </Text>
                  <Text style={styles.replyTextBody}>{reply.text}</Text>
                  <Text style={styles.replyTime}>{reply.time}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

// --- Chatbot Message Item
function ChatbotBubble({ message, sender, image }) {
  const isUser = sender === "user";
  return (
    <View style={[styles.chatbotBubble, isUser ? styles.userBubble : styles.botBubble]}>
      {image && (
        <Image
          source={{ uri: image }}
          style={{ width: 110, height: 70, borderRadius: 9, marginBottom: 6 }}
          resizeMode="cover"
        />
      )}
      <Text style={{ color: isUser ? "#222" : "#fff" }}>{message}</Text>
    </View>
  );
}

export default function Chatbot() {
  const router = useRouter();
  const [menuVisible, setMenuVisible] = useState(false);
  const [activeTab, setActiveTab] = useState("chatbot");
  const [comments, setComments] = useState(mockComments);

  // Chatbot Q&A logic
  const [chatbotMessages, setChatbotMessages] = useState([
    { message: "👋 Welcome! Ask me anything about rice diseases.", sender: "bot" },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatbotImage, setChatbotImage] = useState(null);

  // For scroll-to-end and manual scrolling
  const chatbotListRef = useRef(null);

  // Comment thread logic
  const [commentInput, setCommentInput] = useState("");
  const [postingPhoto, setPostingPhoto] = useState(null);

  // Chatbot send (simulates a bot answer and scrolls down)
  const handleChatbotSend = () => {
    if (!chatInput.trim() && !chatbotImage) return;
    setChatbotMessages((prev) => [
      ...prev,
      { message: chatInput, sender: "user", image: chatbotImage },
      { message: `Bot's response to: ${chatInput}`, sender: "bot" },
    ]);
    setChatInput("");
    setChatbotImage(null);
    setTimeout(() => {
      chatbotListRef.current?.scrollToEnd({ animated: true });
    }, 10);
  };

  // Comment Post
  const handlePostComment = () => {
    if (!commentInput.trim() && !postingPhoto) return;
    setComments((prev) => [
      ...prev,
      {
        id: String(prev.length + 1),
        role: "Farmer",
        name: "You",
        avatar: require("../assets/images/Anna.jpg"),
        text: commentInput,
        time: "Just now",
        image: postingPhoto,
        replies: [],
      },
    ]);
    setCommentInput("");
    setPostingPhoto(null);
    Keyboard.dismiss();
  };

  // Reply
  const handleReply = (commentId, replyText) => {
    setComments((prev) =>
      prev.map((comment) =>
        comment.id === commentId
          ? {
              ...comment,
              replies: [
                ...(comment.replies || []),
                {
                  id: `${commentId}-${(comment.replies ? comment.replies.length + 1 : 1)}`,
                  role: "Student",
                  name: "You",
                  avatar: require("../assets/images/Leo.jpg"),
                  text: replyText,
                  time: "Just now",
                },
              ],
            }
          : comment
      )
    );
  };

  const handleLogout = () => {
    setMenuVisible(false);
    router.replace("/login-type");
  };

  // Reply Modal
  const handleReplyPrompt = (commentId) => {
    if (Platform.OS === "web") {
      const reply = window.prompt("Type your reply:");
      if (reply) handleReply(commentId, reply);
    }
  };

  const renderHeader = () => (
    <View>
      <View style={styles.headerContainer}>
        <View style={styles.bigLogoCircle}>
          <Image
            source={require("../assets/images/HumAI_logo.png")}
            style={styles.bigLogo}
            resizeMode="cover"
          />
        </View>
        <TouchableOpacity
          style={styles.centerFaqs}
          activeOpacity={0.7}
          onPress={() => router.push("/faqs")}
        >
          <Ionicons name="help-circle-outline" size={22} color="#229A4D" style={{ marginRight: 7 }} />
          <Text style={styles.faqText}>View FAQs</Text>
        </TouchableOpacity>
      </View>
      {/* --- Chatbot Q&A box --- */}
      <View style={styles.askBox}>
        <Text style={styles.askTitle}>Ask the Chatbot</Text>
        <FlatList
          ref={chatbotListRef}
          data={chatbotMessages}
          keyExtractor={(_, idx) => `chatbot-msg-${idx}`}
          renderItem={({ item }) => (
            <ChatbotBubble message={item.message} sender={item.sender} image={item.image} />
          )}
          style={{ height: 240 }}
          scrollEnabled={true}
          showsVerticalScrollIndicator={true}
          onContentSizeChange={() =>
            chatbotListRef.current?.scrollToEnd({ animated: true })
          }
          contentContainerStyle={{ flexGrow: 1, justifyContent: "flex-end" }}
        />
        <View style={styles.chatbotInputRow}>
          <TouchableOpacity
            style={styles.chatbotPhotoBtn}
            onPress={() => pickImageAsyncExpo(setChatbotImage)}
          >
            <Feather name="camera" size={22} color="#22BB66" />
          </TouchableOpacity>
          <TextInput
            style={styles.chatbotInput}
            placeholder="Type your question for the chatbot..."
            multiline
            value={chatInput}
            onChangeText={setChatInput}
          />
          <TouchableOpacity
            style={styles.chatbotSendBtn}
            onPress={handleChatbotSend}
            disabled={!chatInput.trim() && !chatbotImage}
          >
            <Ionicons name="send" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
        {chatbotImage && (
          <Image
            source={{ uri: chatbotImage }}
            style={styles.chatbotPhotoPreview}
          />
        )}
      </View>
      <Text style={styles.threadTitle}>🌾 Rice Plant Disease Comment Thread</Text>
      {/* --- Thread input box --- */}
      <View style={styles.threadInputArea}>
        <View style={styles.threadInputRow}>
          <TouchableOpacity style={styles.photoBtn} onPress={() => pickImageAsyncExpo(setPostingPhoto)}>
            <Feather name="camera" size={22} color="#22BB66" />
          </TouchableOpacity>
          <TextInput
            style={styles.commentInput}
            placeholder="Type a comment..."
            multiline
            value={commentInput}
            onChangeText={setCommentInput}
          />
          <TouchableOpacity
            style={styles.sendBtn}
            onPress={handlePostComment}
            disabled={!commentInput.trim() && !postingPhoto}
          >
            <Ionicons name="send" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
        {postingPhoto && <Image source={{ uri: postingPhoto }} style={styles.postingPhotoPreview} />}
      </View>
    </View>
  );

  return (
    <LinearGradient colors={["#18B949", "#1D492D"]} style={styles.bg}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>Chatbot</Text>
        <TouchableOpacity onPress={() => setMenuVisible(true)} activeOpacity={0.7}>
          <Feather name="menu" size={22} color="#fff" />
        </TouchableOpacity>
      </View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <FlatList
          data={comments}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <CommentItem comment={item} onReply={() => handleReplyPrompt(item.id)} />
          )}
          ListHeaderComponent={renderHeader}
          contentContainerStyle={{ paddingBottom: 70, paddingHorizontal: 14 }}
        />
      </KeyboardAvoidingView>
      {menuVisible && (
        <TouchableOpacity
          style={styles.menuOverlay}
          activeOpacity={1}
          onPress={() => setMenuVisible(false)}
        >
          <TouchableWithoutFeedback>
            <View style={styles.dropdownMenu}>
              <TouchableOpacity
                style={styles.dropdownItem}
                onPress={() => {
                  setMenuVisible(false);
                  router.push("/dashboard");
                }}
              >
                <Text style={styles.dropdownText}>Dashboard</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.dropdownItem}
                onPress={() => {
                  setMenuVisible(false);
                  router.push("/profile");
                }}
              >
                <Text style={styles.dropdownText}>Profile</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.dropdownItem} onPress={handleLogout}>
                <Text style={styles.dropdownText}>Logout</Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </TouchableOpacity>
      )}
      <TabBar activeTab={activeTab} setActiveTab={setActiveTab} router={router} />
    </LinearGradient>
  );
}

// --- Styles (unchanged from previous code) ---

const DARK = "#143B28";
const styles = StyleSheet.create({
  bg: { flex: 1 },
  topBar: {
    paddingTop: 56,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    zIndex: 5,
  },
  title: { color: "#fff", fontSize: 18, fontWeight: "700" },
  headerContainer: { alignItems: "center", width: "100%", marginTop: 24 },
  bigLogoCircle: {
    backgroundColor: "#fff",
    borderWidth: 3,
    borderColor: "#22BB66",
    borderRadius: 90,
    width: 180,
    height: 180,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
    shadowColor: "#18B949",
    shadowOpacity: 0.16,
    shadowRadius: 14,
    elevation: 10,
  },
  bigLogo: {
    width: 140,
    height: 140,
    borderRadius: 70,
  },
  centerFaqs: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginVertical: 10,
    backgroundColor: "#F6FFF7",
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 7,
    shadowColor: "#22BB66",
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 1,
  },
  faqText: {
    color: "#229A4D",
    fontWeight: "700",
    fontSize: 17,
    letterSpacing: 0.5,
  },
  askTitle: {
    color: "#229A4D",
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 6,
    alignSelf: "center",
  },
  askBox: {
    backgroundColor: "#F6FFF7",
    borderRadius: 14,
    padding: 14,
    width: "100%",
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.09,
    shadowRadius: 5,
    elevation: 2,
  },
  chatbotBubble: {
    alignSelf: "flex-start",
    borderRadius: 13,
    padding: 11,
    marginBottom: 7,
    maxWidth: "90%",
  },
  userBubble: {
    backgroundColor: "#FFD",
    alignSelf: "flex-end",
  },
  botBubble: {
    backgroundColor: "#22BB66",
  },
  chatbotInputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginTop: 7,
    borderRadius: 8,
    backgroundColor: "#fff",
    minHeight: 44,
    paddingLeft: 5,
    marginBottom: 4,
    justifyContent: "flex-start",
  },
  chatbotInput: {
    flex: 1,
    color: "#222",
    fontSize: 15,
    minHeight: 44,
    maxHeight: 110,
    paddingHorizontal: 5,
    paddingRight: 35,
  },
  chatbotPhotoBtn: {
    marginRight: 7,
    padding: 7,
  },
  chatbotSendBtn: {
    position: "absolute",
    right: 2,
    bottom: 2,
    padding: 10,
    backgroundColor: "#22BB66",
    borderRadius: 999,
    zIndex: 2,
  },
  chatbotPhotoPreview: {
    width: 80,
    height: 60,
    borderRadius: 9,
    marginTop: 8,
    alignSelf: "flex-start",
  },
  threadTitle: {
    color: "#22BB66",
    fontSize: 18,
    fontWeight: "700",
    marginVertical: 18,
    alignSelf: "flex-start",
  },
  threadInputArea: {
    backgroundColor: "#F6FFF7",
    borderRadius: 14,
    padding: 12,
    width: "100%",
    marginBottom: 14,
    shadowColor: "#000",
    shadowOpacity: 0.09,
    shadowRadius: 5,
    elevation: 2,
  },
  threadInputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
  },
  commentInput: {
    flex: 1,
    color: "#222",
    fontSize: 15,
    minHeight: 44,
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingHorizontal: 8,
    marginBottom: 0,
    marginRight: 7,
  },
  photoBtn: {
    padding: 8,
    borderRadius: 7,
    marginRight: 5,
    backgroundColor: "#E6FFF6",
  },
  sendBtn: {
    padding: 10,
    borderRadius: 20,
    backgroundColor: "#22BB66",
    marginLeft: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  postingPhotoPreview: {
    width: 80,
    height: 60,
    borderRadius: 9,
    marginTop: 8,
    alignSelf: "flex-start",
  },
  commentItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 14,
    backgroundColor: "#F6FFF7",
    borderRadius: 13,
    padding: 10,
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  avatar: { width: 38, height: 38, borderRadius: 24, marginRight: 10 },
  commentContent: { flex: 1 },
  commentHeader: { flexDirection: "row", alignItems: "center", marginBottom: 2 },
  commentName: { fontWeight: "800", fontSize: 15, marginRight: 6, color: "#193" },
  commentRoleChip: {
    fontSize: 13,
    color: "#fff",
    backgroundColor: "#22BB66",
    borderRadius: 6,
    paddingHorizontal: 7,
    fontWeight: "700",
    overflow: "hidden",
    marginRight: 6,
  },
  commentTime: { fontSize: 12, color: "#859" },
  commentText: { fontSize: 14, color: "#222", marginTop: 2, marginBottom: 4 },
  commentImage: { width: 128, height: 88, borderRadius: 11, marginTop: 5 },
  replyArea: { marginTop: 5, paddingLeft: 17 },
  replyItem: { flexDirection: "row", marginBottom: 4, alignItems: "flex-start" },
  replyAvatar: { width: 26, height: 26, borderRadius: 13, marginRight: 5 },
  replyName: { fontWeight: "700", fontSize: 13, color: "#128" },
  replyTextBody: { color: "#333", fontSize: 13, marginBottom: 2 },
  replyTime: { fontSize: 12, color: "#888" },
  replyBtn: { alignSelf: "flex-start", marginTop: 2 },
  replyText: { color: "#22BB66", fontWeight: "700", fontSize: 13 },
  menuOverlay: {
    position: "absolute",
    top: 0, left: 0, right: 0, bottom: 0,
    zIndex: 2000,
  },
  dropdownMenu: {
    position: "absolute",
    top: 64,
    right: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingVertical: 6,
    width: 170,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.24,
    shadowRadius: 16,
    elevation: 16,
    zIndex: 2100,
  },
  dropdownItem: { paddingHorizontal: 16, paddingVertical: 12},
  dropdownText: { fontSize: 16, color: DARK, fontWeight: "700" },
});

const tabBarStyles = StyleSheet.create({
  tabBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#F6FFF7",
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    paddingBottom: 20,
    paddingTop: 21,
    paddingHorizontal: 10,
    shadowColor: "#000",
    shadowOpacity: 0.09,
    shadowRadius: 8,
    elevation: 6,
  },
  tabItem: { alignItems: "center", flex: 1, gap: 4, justifyContent: "center" },
  tabLabel: { color: "#143B28", fontSize: 12, fontWeight: "700", marginTop: 2 },
});
