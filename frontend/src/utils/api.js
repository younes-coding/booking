// Fallback sample products used ONLY if the PHP API cannot be reached (e.g. static offline preview)
export const FALLBACK_PRODUCTS = [
  {
    id: 1,
    name: 'خيمة ملكية بيضاء وذهبية',
    description: 'خيمة زفاف فاخرة بتصميم عصري أبيض وذهبي مع ثريات كريستالية وإضاءة دافئة.',
    price: 45000,
    image: '1775326799_1775234238_tente.jfif',
    category: 'الخيام',
    quantity: 5,
    featured: 1,
    features: ['تصميم ملكي فاخر', 'إضاءة LED ذهبية مدمجة', 'مقاومة للعوامل الجوية', 'توصيل وتركيب مجاني'],
  },
  {
    id: 2,
    name: 'طاولة ضيافة ذهبية فاخرة',
    description: 'طاولة مستديرة بإطار ذهبي مصقول وسطح رخامي أبيض أنيق تتسع لـ 10 ضيوف.',
    price: 3500,
    image: '1775141552_table.jfif',
    category: 'الطاولات',
    quantity: 30,
    featured: 1,
    features: ['سطح رخامي أبيض', 'هيكل ذهبي مقاوم للصدأ', 'مقاس مثالي للقاعات'],
  },
  {
    id: 3,
    name: 'كرسي نابليون ذهبي',
    description: 'كراسي احتفالات كلاسيكية مريحة بوسادة بيضاء مخملية وإطار ذهبي لامع.',
    price: 600,
    image: '1775743234_1775234200_chair.jfif',
    category: 'الكراسي',
    quantity: 250,
    featured: 1,
    features: ['وسادة بيضاء فاخرة', 'تشطيب ذهبي لامع', 'خفيف ومتين'],
  },
  {
    id: 4,
    name: 'قوس ورود ملكي للمنصة',
    description: 'ديكور قوس أبيض مزين بالورود الحريرية واللمسات الذهبية لتصوير العروسين.',
    price: 18000,
    image: '1775743306_weding.jfif',
    category: 'الديكورات',
    quantity: 4,
    featured: 1,
    features: ['ورود بيضاء فاخرة', 'إطار ذهبي هندسي', 'إضاءة سبوت لايت'],
  },
];

let csrfTokenStore = '';

export function setCsrfToken(token) {
  if (typeof token === 'string' && token) {
    csrfTokenStore = token;
  }
}

export async function ensureCsrfToken() {
  if (csrfTokenStore) return csrfTokenStore;
  const res = await fetch('./api/auth.php', { credentials: 'include' });
  const data = await parseJsonSafe(res);
  if (data.csrfToken) {
    csrfTokenStore = data.csrfToken;
  }
  return csrfTokenStore;
}

export async function secureFetch(url, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const headers = new Headers(options.headers || {});

  if (method !== 'GET' && method !== 'HEAD') {
    const token = await ensureCsrfToken();
    if (token) {
      headers.set('X-CSRF-Token', token);
    }
  }

  let res = await fetch(url, {
    ...options,
    method,
    credentials: 'include',
    headers,
  });

  if (res.status === 403 && method !== 'GET') {
    const cloned = res.clone();
    try {
      const errBody = await cloned.json();
      if (errBody?.code === 'CSRF_INVALID') {
        csrfTokenStore = '';
        const freshToken = await ensureCsrfToken();
        if (freshToken) {
          headers.set('X-CSRF-Token', freshToken);
          res = await fetch(url, {
            ...options,
            method,
            credentials: 'include',
            headers,
          });
        }
      }
    } catch {
      // Ignore parse failure
    }
  }

  return res;
}

export function resolveImageUrl(imageName) {
  if (!imageName) return './images/table.jfif';
  const clean = imageName.split('/').pop();
  return `./images/${clean}`;
}

export async function parseJsonSafe(res) {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error('استجابة غير صالحة من الخادم');
  }
}

export async function fetchProducts(featuredOnly = false) {
  const url = featuredOnly ? './api/products.php?featured=1' : './api/products.php';
  try {
    const res = await fetch(url, { credentials: 'include' });
    if (!res.ok) throw new Error('API error');
    const data = await parseJsonSafe(res);
    return { products: data.products || [], isFallback: false };
  } catch {
    const list = featuredOnly ? FALLBACK_PRODUCTS.filter((p) => p.featured === 1) : FALLBACK_PRODUCTS;
    return { products: list, isFallback: true };
  }
}

export async function fetchProductById(id) {
  try {
    const res = await fetch(`./api/products.php?id=${id}`, { credentials: 'include' });
    if (!res.ok) throw new Error('API error');
    const data = await parseJsonSafe(res);
    return { product: data.product, isFallback: false };
  } catch {
    const found = FALLBACK_PRODUCTS.find((p) => p.id === Number(id)) || FALLBACK_PRODUCTS[0];
    return { product: found, isFallback: true };
  }
}

export async function fetchBookedDates(productId) {
  try {
    const res = await fetch(`./api/bookings.php?product_id=${productId}`, { credentials: 'include' });
    if (!res.ok) throw new Error('API error');
    return await parseJsonSafe(res);
  } catch {
    return { bookedDates: [], totalStock: 10 };
  }
}

export async function checkDateRange(productId, startDate, endDate) {
  const res = await secureFetch('./api/bookings.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'check_date',
      product_id: productId,
      start_date: startDate,
      end_date: endDate,
    }),
  });
  return await parseJsonSafe(res);
}

export async function checkAvailability(productId, startDate, endDate) {
  const res = await fetch(
    `./api/bookings.php?action=check_availability&product_id=${productId}&start_date=${encodeURIComponent(startDate)}&end_date=${encodeURIComponent(endDate)}`,
    { credentials: 'include' }
  );
  return await parseJsonSafe(res);
}

export async function submitBooking(payload) {
  const res = await secureFetch('./api/bookings.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'book', ...payload }),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'تعذر إرسال الحجز');
  }
  return data;
}

export async function fetchMyBookings() {
  const res = await fetch('./api/bookings.php?action=my', { credentials: 'include' });
  const data = await parseJsonSafe(res);
  if (!res.ok) throw new Error(data.error || 'تعذر جلب الحجوزات');
  return data;
}
