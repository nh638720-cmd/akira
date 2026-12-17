/**
 * Akira Bangladesh ↔ Olshop Admin Panel — Unified REST API Server
 * Zero external dependencies (uses Node.js built-in http, fs, path, url).
 *
 * Run:
 *   node akira_api_server.js
 *
 * URLs after starting:
 *   Storefront (Akira): http://localhost:4000/
 *   Admin Panel (Olshop): http://localhost:4000/admin
 *   REST API Base: http://localhost:4000/api
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const PORT = Number(process.env.PORT || 4000);
const DB_FILE = path.join(__dirname, 'akira_db.json');
const STORE_HTML = path.join(__dirname, 'akira_storefront_connected.html');
const ADMIN_HTML = path.join(__dirname, 'ecommerce_admin_panel.html');

const DEFAULT_DB = {
  storeConfig: {
    storeName: 'Akira Bangladesh',
    storeNameBn: 'আকিরা বাংলাদেশ',
    paymentNumber: '01870108221',
    dhakaCharge: 70,
    outsideDhakaCharge: 120,
    currency: 'BDT'
  },
  products: [
    { id: 'P-101', name: 'Adhunik Bangla Rachanabali (Hardcover)', nameBn: 'আধুনিক বাংলা রচনাবলি (হার্ডকভার)', title: 'আধুনিক বাংলা রচনাবলি (হার্ডকভার)', author: 'হুমায়ূন আহমেদ', code: 'AK-101', category: 'বই', bookSub: 'রচনাসমগ্র/সংকলন', brand: 'Akira Books', regularPrice: 800, price: 650, oldPrice: 800, stock: 35, badge: 'Best Seller', rating: 4.9, accent: '#c8102e', status: 'Published', syncWeb: true },
    { id: 'P-102', name: '20,000mAh 22.5W Fast Charge Power Bank', nameBn: '২০,০০০mAh ২২.৫W ফাস্ট চার্জ পাওয়ার ব্যাংক', title: '20,000mAh 22.5W Fast Charge Power Bank', code: 'AK-102', category: 'Power Bank', brand: 'Akira Tech', regularPrice: 2500, price: 2150, oldPrice: 2500, stock: 22, badge: 'Fast Charge', rating: 4.8, status: 'Published', syncWeb: true },
    { id: 'P-103', name: 'Sirat-e-Rasul (Complete Volume)', nameBn: 'সিরাতে রাসুল ﷺ (সম্পূর্ণ খণ্ড)', title: 'সিরাতে রাসুল ﷺ (সম্পূর্ণ খণ্ড)', author: 'মাওলানা সাফিউর রহমান', code: 'AK-103', category: 'সিরাতে রাসুল ﷺ', bookSub: 'ইতিহাস ও ঐতিহ্য', brand: 'Akira Books', regularPrice: 1200, price: 980, oldPrice: 1200, stock: 18, badge: 'Best Seller', rating: 5.0, accent: '#047857', status: 'Published', syncWeb: true },
    { id: 'P-104', name: 'Smart AMOLED Fitness Watch', nameBn: 'স্মার্ট অ্যামোলেড ফিটনেস ওয়াচ', title: 'Smart AMOLED Fitness Watch', code: 'AK-104', category: 'Wearable Technologies', brand: 'Akira Tech', regularPrice: 4100, price: 3490, oldPrice: 4100, stock: 15, badge: 'New', rating: 4.7, status: 'Published', syncWeb: true },
    { id: 'P-105', name: 'University Admission Preparation Guide', nameBn: 'বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি গাইড', title: 'বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি গাইড', author: 'শিক্ষা গবেষণা পরিষদ', code: 'AK-105', category: 'ভর্তি পরীক্ষার প্রস্তুতি', bookSub: 'প্রফেশনাল, জা...', brand: 'Akira Books', regularPrice: 650, price: 540, oldPrice: 650, stock: 40, badge: 'New Released', rating: 4.8, accent: '#1d4ed8', status: 'Published', syncWeb: true },
    { id: 'P-106', name: 'Wireless ANC Studio Headphones', nameBn: 'ওয়্যারলেস এএনসি স্টুডিও হেডফোন', title: 'Wireless ANC Studio Headphones', code: 'AK-106', category: 'Sound and Audio System', brand: 'Akira Audio', regularPrice: 3400, price: 2890, oldPrice: 3400, stock: 12, badge: 'Hot Deal', rating: 4.7, status: 'Published', syncWeb: true },
    { id: 'P-107', name: 'Premium Cotton Polo & Crew T-Shirt', nameBn: 'প্রিমিয়াম কটন পোলো ও ক্রু টি-শার্ট', title: 'Premium Cotton Polo & Crew T-Shirt', code: 'AK-107', category: 'T-shirt', brand: 'Akira Fashion', regularPrice: 750, price: 590, oldPrice: 750, stock: 50, badge: 'Comfort', rating: 4.6, status: 'Published', syncWeb: true },
    { id: 'P-108', name: 'Digital Blood Pressure Monitor', nameBn: 'ডিজিটাল ব্লাড প্রেশার মনিটর', title: 'Digital Blood Pressure Monitor', code: 'AK-108', category: 'Medical Devices & Accessories', brand: 'Akira Care', regularPrice: 2200, price: 1850, oldPrice: 2200, stock: 20, badge: 'Verified', rating: 4.9, status: 'Published', syncWeb: true }
  ],
  orders: [
    {
      id: 'ORD-BD-1001',
      customerName: 'Noor Hasan',
      customer: 'Noor Hasan',
      customerBn: 'নূর হাসান',
      phone: '01711000000',
      address: 'Dhanmondi, Dhaka',
      zone: 'inside_dhaka',
      deliveryCharge: 70,
      paymentMethod: 'bKash',
      senderNumber: '01711000000',
      trxId: 'TXN982341',
      payment: 'Paid',
      status: 'Processing',
      courier: 'Steadfast',
      courierBn: 'স্টেডফাস্ট',
      item: 'আধুনিক বাংলা রচনাবলি (হার্ডকভার) (x1)',
      itemBn: 'আধুনিক বাংলা রচনাবলি (হার্ডকভার) (১টি)',
      total: 720,
      createdAt: new Date().toISOString(),
      items: [{ id: 'P-101', title: 'আধুনিক বাংলা রচনাবলি (হার্ডকভার)', price: 650, qty: 1 }]
    }
  ],
  customers: [],
  subscribers: [],
  vouchers: [
    { code: 'OLSHOP20', discount: '20% OFF', discountBn: '২০% ছাড়', minSpend: 1000, active: true },
    { code: 'FREESHIP', discount: 'Free Delivery', discountBn: 'ফ্রি ডেলিভারি', minSpend: 500, active: true }
  ],
  campaigns: [
    { id: 'CM1', name: 'Winter Mega Sale 2026', nameBn: 'উইন্টার মেগা সেল ২০২৬', commission: '2%', joined: true },
    { id: 'CM2', name: '12.12 Flash Festival', nameBn: '১২.১২ ফ্ল্যাশ উৎসব', commission: '3%', joined: false }
  ],
  messages: [
    { id: 'M1', buyer: 'Nadia Rahman', buyerBn: 'নাদিয়া রহমান', msg: 'When will my order be dispatched?', msgBn: 'আমার অর্ডার কখন ডেলিভারি হবে?', replyText: '', replied: false }
  ],
  updatedAt: new Date().toISOString()
};

function readDB() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), 'utf-8');
      return structuredClone(DEFAULT_DB);
    }
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  } catch (err) {
    return structuredClone(DEFAULT_DB);
  }
}

const sseClients = new Set();
function notifyClients(eventType = 'DB_UPDATED') {
  const payload = `data: ${JSON.stringify({ type: eventType, ts: Date.now() })}\n\n`;
  for (const client of sseClients) {
    try { client.write(payload); } catch (e) { sseClients.delete(client); }
  }
}

function writeDB(db, eventType = 'DB_UPDATED') {
  db.updatedAt = new Date().toISOString();
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  notifyClients(eventType);
  return db;
}

function setCORS(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-API-Key');
}

function sendJSON(res, code, data) {
  setCORS(res);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 5 * 1024 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); } catch (e) { resolve({}); }
    });
    req.on('error', reject);
  });
}

function serveHTML(res, filePath) {
  if (!fs.existsSync(filePath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('HTML file not found: ' + path.basename(filePath));
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(fs.readFileSync(filePath, 'utf-8'));
}

const server = http.createServer(async (req, res) => {
  setCORS(res);
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  const reqUrl = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = reqUrl.pathname;

  // Serve web apps directly if opened from Node server
  if (pathname === '/' || pathname === '/store' || pathname === '/akira_storefront_connected.html') {
    return serveHTML(res, STORE_HTML);
  }
  if (pathname === '/admin' || pathname === '/ecommerce_admin_panel.html') {
    return serveHTML(res, ADMIN_HTML);
  }

  const db = readDB();

  // ---- Health & Full Sync ----
  if (pathname === '/api/health' && req.method === 'GET') {
    return sendJSON(res, 200, {
      ok: true,
      service: 'Akira-Olshop Unified API',
      port: PORT,
      counts: {
        products: db.products.length,
        orders: db.orders.length,
        customers: db.customers.length,
        subscribers: db.subscribers.length,
        messages: db.messages.length,
        vouchers: db.vouchers.length
      },
      updatedAt: db.updatedAt
    });
  }

  if (pathname === '/api/events' && req.method === 'GET') {
    setCORS(res);
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive'
    });
    res.write(`data: ${JSON.stringify({ type: 'CONNECTED', ts: Date.now() })}\n\n`);
    sseClients.add(res);
    req.on('close', () => sseClients.delete(res));
    return;
  }

  if (pathname === '/api/sync' && req.method === 'GET') {
    return sendJSON(res, 200, { ok: true, source: 'api', ...db });
  }

  // ---- Products ----
  if (pathname === '/api/products' && req.method === 'GET') {
    return sendJSON(res, 200, { ok: true, products: db.products });
  }
  if (pathname === '/api/products' && req.method === 'POST') {
    const body = await readBody(req);
    const id = body.id || ('AK-' + Date.now());
    const item = {
      ...body,
      id,
      title: body.title || body.nameBn || body.name || 'New Product',
      price: Number(body.price || 0),
      stock: Number(body.stock || 0),
      status: body.status || 'Published',
      syncWeb: body.syncWeb !== false
    };
    const idx = db.products.findIndex(p => p.id === id);
    if (idx >= 0) db.products[idx] = { ...db.products[idx], ...item };
    else db.products.unshift(item);
    writeDB(db);
    return sendJSON(res, 201, { ok: true, product: item });
  }
  const prodMatch = pathname.match(/^\/api\/products\/([^/]+)$/);
  if (prodMatch) {
    const pid = decodeURIComponent(prodMatch[1]);
    if (req.method === 'PUT' || req.method === 'PATCH') {
      const body = await readBody(req);
      const idx = db.products.findIndex(p => p.id === pid);
      if (idx === -1) return sendJSON(res, 404, { ok: false, error: 'Product not found' });
      db.products[idx] = { ...db.products[idx], ...body, id: pid };
      writeDB(db);
      return sendJSON(res, 200, { ok: true, product: db.products[idx] });
    }
    if (req.method === 'DELETE') {
      db.products = db.products.filter(p => p.id !== pid);
      writeDB(db);
      return sendJSON(res, 200, { ok: true, deleted: pid });
    }
  }

  // ---- Orders ----
  if (pathname === '/api/orders' && req.method === 'GET') {
    return sendJSON(res, 200, { ok: true, orders: db.orders });
  }
  if (pathname === '/api/orders' && req.method === 'POST') {
    const body = await readBody(req);
    const id = body.id || ('ORD-BD-' + Math.floor(1000 + Math.random() * 9000));
    const items = Array.isArray(body.items) ? body.items : [];
    const order = {
      ...body,
      id,
      customerName: body.customerName || body.customer || 'Online Buyer',
      customer: body.customer || body.customerName || 'Online Buyer',
      item: body.item || (items.length ? items.map(i => `${i.title || i.name} (x${i.qty || 1})`).join(', ') : 'Order Item'),
      total: Number(body.total || 0),
      status: body.status || 'Processing',
      payment: body.payment || (body.paymentMethod && body.paymentMethod !== 'Cash on Delivery' && body.trxId ? 'Paid' : 'Not yet paid'),
      courier: body.courier || (body.zone === 'outside_dhaka' ? 'RedX' : 'Steadfast'),
      createdAt: body.createdAt || new Date().toISOString()
    };
    db.orders.unshift(order);
    // Deduct stock automatically
    items.forEach(it => {
      const p = db.products.find(x => x.id === it.id);
      if (p) p.stock = Math.max(0, Number(p.stock || 0) - Number(it.qty || 1));
    });
    writeDB(db);
    return sendJSON(res, 201, { ok: true, order });
  }
  const orderMatch = pathname.match(/^\/api\/orders\/([^/]+)$/);
  if (orderMatch && (req.method === 'PATCH' || req.method === 'PUT')) {
    const oid = decodeURIComponent(orderMatch[1]);
    const body = await readBody(req);
    const idx = db.orders.findIndex(o => o.id === oid);
    if (idx === -1) return sendJSON(res, 404, { ok: false, error: 'Order not found' });
    db.orders[idx] = { ...db.orders[idx], ...body, id: oid };
    writeDB(db);
    return sendJSON(res, 200, { ok: true, order: db.orders[idx] });
  }

  // ---- Customers ----
  if (pathname === '/api/customers' && req.method === 'GET') {
    return sendJSON(res, 200, { ok: true, customers: db.customers });
  }
  if (pathname === '/api/customers' && req.method === 'POST') {
    const body = await readBody(req);
    const cust = { ...body, id: body.id || ('CUST-' + Date.now()) };
    const idx = db.customers.findIndex(c => c.phone && c.phone === cust.phone);
    if (idx >= 0) db.customers[idx] = { ...db.customers[idx], ...cust };
    else db.customers.unshift(cust);
    writeDB(db);
    return sendJSON(res, 201, { ok: true, customer: cust });
  }

  // ---- Subscribers ----
  if (pathname === '/api/subscribers' && req.method === 'GET') {
    return sendJSON(res, 200, { ok: true, subscribers: db.subscribers });
  }
  if (pathname === '/api/subscribers' && req.method === 'POST') {
    const body = await readBody(req);
    const email = String(body.email || '').trim().toLowerCase();
    if (!email) return sendJSON(res, 400, { ok: false, error: 'Email required' });
    if (!db.subscribers.includes(email)) db.subscribers.unshift(email);
    writeDB(db);
    return sendJSON(res, 201, { ok: true, email, subscribers: db.subscribers });
  }

  // ---- Buyer Messages (Live Support Chat) ----
  if (pathname === '/api/messages' && req.method === 'GET') {
    return sendJSON(res, 200, { ok: true, messages: db.messages });
  }
  if (pathname === '/api/messages' && req.method === 'POST') {
    const body = await readBody(req);
    const msg = {
      id: body.id || ('MSG-' + Date.now()),
      buyer: body.buyer || 'Akira Visitor',
      buyerBn: body.buyerBn || body.buyer || 'আকিরা ভিজিটর',
      msg: body.msg || '',
      msgBn: body.msgBn || body.msg || '',
      replyText: body.replyText || '',
      replied: !!body.replied
    };
    db.messages.unshift(msg);
    writeDB(db);
    return sendJSON(res, 201, { ok: true, message: msg });
  }
  const msgMatch = pathname.match(/^\/api\/messages\/([^/]+)$/);
  if (msgMatch && (req.method === 'PATCH' || req.method === 'PUT')) {
    const mid = decodeURIComponent(msgMatch[1]);
    const body = await readBody(req);
    const idx = db.messages.findIndex(m => m.id === mid);
    if (idx === -1) return sendJSON(res, 404, { ok: false, error: 'Message not found' });
    db.messages[idx] = { ...db.messages[idx], ...body, replied: true };
    writeDB(db);
    return sendJSON(res, 200, { ok: true, message: db.messages[idx] });
  }

  // ---- Vouchers & Campaigns ----
  if (pathname === '/api/vouchers' && req.method === 'GET') {
    return sendJSON(res, 200, { ok: true, vouchers: db.vouchers });
  }
  if (pathname === '/api/vouchers' && req.method === 'POST') {
    const body = await readBody(req);
    const v = {
      code: String(body.code || 'SAVE' + Math.floor(10 + Math.random() * 89)).toUpperCase(),
      discount: body.discount || '15% OFF',
      discountBn: body.discountBn || '১৫% ছাড়',
      minSpend: Number(body.minSpend || 0),
      active: body.active !== false
    };
    db.vouchers.unshift(v);
    writeDB(db);
    return sendJSON(res, 201, { ok: true, voucher: v });
  }

  const voucherMatch = pathname.match(/^\/api\/vouchers\/([^/]+)$/);
  if (voucherMatch && (req.method === 'PATCH' || req.method === 'PUT')) {
    const code = decodeURIComponent(voucherMatch[1]).toUpperCase();
    const body = await readBody(req);
    const idx = db.vouchers.findIndex(v => String(v.code).toUpperCase() === code);
    if (idx === -1) return sendJSON(res, 404, { ok: false, error: 'Voucher not found' });
    db.vouchers[idx] = { ...db.vouchers[idx], ...body };
    writeDB(db, 'VOUCHER_UPDATED');
    return sendJSON(res, 200, { ok: true, voucher: db.vouchers[idx] });
  }

  if (pathname === '/api/campaigns' && req.method === 'GET') {
    return sendJSON(res, 200, { ok: true, campaigns: db.campaigns });
  }
  const campMatch = pathname.match(/^\/api\/campaigns\/([^/]+)$/);
  if (campMatch && (req.method === 'PATCH' || req.method === 'PUT')) {
    const cid = decodeURIComponent(campMatch[1]);
    const body = await readBody(req);
    const idx = db.campaigns.findIndex(c => c.id === cid);
    if (idx === -1) return sendJSON(res, 404, { ok: false, error: 'Campaign not found' });
    db.campaigns[idx] = { ...db.campaigns[idx], ...body };
    writeDB(db, 'CAMPAIGN_UPDATED');
    return sendJSON(res, 200, { ok: true, campaign: db.campaigns[idx] });
  }

  // ---- Store Config ----
  if (pathname === '/api/config' && req.method === 'GET') {
    return sendJSON(res, 200, { ok: true, storeConfig: db.storeConfig });
  }
  if (pathname === '/api/config' && (req.method === 'PUT' || req.method === 'PATCH')) {
    const body = await readBody(req);
    db.storeConfig = { ...db.storeConfig, ...body };
    writeDB(db);
    return sendJSON(res, 200, { ok: true, storeConfig: db.storeConfig });
  }

  return sendJSON(res, 404, { ok: false, error: 'API route not found', path: pathname });
});

server.listen(PORT, () => {
  readDB();
  console.log(`\n✅ Akira ↔ Olshop REST API Server running at http://localhost:${PORT}`);
  console.log(`   Storefront : http://localhost:${PORT}/`);
  console.log(`   Admin Panel: http://localhost:${PORT}/admin`);
  console.log(`   API Health : http://localhost:${PORT}/api/health\n`);
});