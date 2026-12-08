/* Ứng dụng chỉ chạy online: service worker này KHÔNG lưu dữ liệu để dùng offline.
   Nó chỉ xóa bộ nhớ đệm offline của các phiên bản cũ rồi tải lại trang để nhận bản mới. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k.startsWith('lop-hoc-robot-')).map(k => caches.delete(k)));
    await self.clients.claim();
    const cs = await self.clients.matchAll({ type: 'window' });
    cs.forEach(c => { try { c.navigate(c.url); } catch (err) { /* bỏ qua */ } });
  })());
});
self.addEventListener('fetch', () => { /* luôn lấy từ mạng */ });
