// ws paketini React Native'deki yerleşik WebSocket ile shimle
// @supabase/realtime-js ws'yi server-side WebSocket olarak kullanır
// Ama React Native'de global WebSocket zaten mevcut

const WebSocket = global.WebSocket;

module.exports = WebSocket;
module.exports.WebSocket = WebSocket;
module.exports.createWebSocketStream = () => {
  throw new Error('createWebSocketStream is not supported in React Native');
};
module.exports.WebSocketServer = function() {
  throw new Error('WebSocketServer is not supported in React Native');
};
module.exports.Server = function() {
  throw new Error('WebSocket.Server is not supported in React Native');
};
