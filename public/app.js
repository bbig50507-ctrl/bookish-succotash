(() => {
  const sampleStays = [
    { id: 'coast', title: 'شقة بإطلالة هادئة على البحر', location: 'وجهة ساحلية · قريبة من الشاطئ', type: 'coast', tags: ['family'], guests: 4, beds: 2, baths: 1, rating: '4.92', price: 95, currency: 'USDT', image: 'assets/stay-coast.webp', label: 'إطلالة بحرية', description: 'مساحة مشرقة بإطلالة مريحة، مناسبة لإجازة قصيرة أو عطلة عائلية. هذه البيانات تجريبية لتوضيح شكل صفحة الإقامة.', sample: true },
    { id: 'cabin', title: 'كوخ خشبي بين التلال الخضراء', location: 'منطقة جبلية · أجواء هادئة', type: 'cabin', tags: [], guests: 5, beds: 3, baths: 2, rating: '4.98', price: 120, currency: 'USDT', image: 'assets/stay-cabin.webp', label: 'الأكثر هدوءًا', description: 'كوخ مستقل تحيط به الطبيعة، مع جلسة خارجية ومساحة مناسبة للمجموعات الصغيرة. المكان والسعر مثالان غير حقيقيين.', sample: true },
    { id: 'city', title: 'استوديو دافئ في قلب المدينة', location: 'وسط المدينة · يسهل الوصول إليه', type: 'city', tags: [], guests: 2, beds: 1, baths: 1, rating: '4.87', price: 75, currency: 'USDT', image: 'assets/stay-city.webp', label: 'مناسب لشخصين', description: 'استوديو عملي بتصميم بسيط، مثالي لزيارة قصيرة. الموقع والوصف والسعر أمثلة تجريبية وليست عرضًا حقيقيًا.', sample: true }
  ];
  let stays = sampleStays;

  const $ = (selector) => document.querySelector(selector);
  const grid = $('#listing-grid');
  const form = $('#search-form');
  const destination = $('#destination');
  const checkin = $('#checkin');
  const checkout = $('#checkout');
  const guestsSelect = $('#guests');
  const count = $('#results-count');
  const empty = $('#empty-state');
  const favoritesFilter = $('#favorites-filter');
  const dialog = $('#detail-dialog');
  const toast = $('#toast');
  const saved = new Set(JSON.parse(localStorage.getItem('masaken-favorites') || '[]'));
  const config = window.MASAKEN_FIREBASE || {};
  const firebaseLib = window.firebase;
  let auth = null;
  let db = null;
  let firebaseInitError = null;
  let currentUser = null;
  let selectedStay = null;
  let activeCategory = 'all';
  let onlyFavorites = false;
  let toastTimer;

  if (firebaseLib && config.apiKey && config.authDomain && config.projectId && config.appId) {
    try {
      const firebaseApp = firebaseLib.apps.length
        ? firebaseLib.app()
        : firebaseLib.initializeApp(config);
      auth = firebaseApp.auth();
      db = firebaseApp.firestore();
    } catch (error) {
      firebaseInitError = error;
      console.error('Firebase initialization failed:', error);
    }
  }

  function toLocalDateValue(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function addDays(dateValue, days) {
    const date = new Date(`${dateValue}T12:00:00`);
    date.setDate(date.getDate() + days);
    return toLocalDateValue(date);
  }

  const today = toLocalDateValue(new Date());
  checkin.min = today;
  checkout.min = today;
  $('#booking-checkin').min = today;
  $('#booking-checkout').min = today;
  $('#current-year').textContent = String(new Date().getFullYear());

  function syncSearchDateLimits() {
    if (checkin.value) {
      checkout.min = addDays(checkin.value, 1);
      if (checkout.value && checkout.value <= checkin.value) checkout.value = '';
    } else {
      checkout.min = today;
    }
  }

  function syncBookingDateLimits() {
    const bookingCheckin = $('#booking-checkin');
    const bookingCheckout = $('#booking-checkout');
    if (bookingCheckin.value) {
      bookingCheckout.min = addDays(bookingCheckin.value, 1);
      if (bookingCheckout.value && bookingCheckout.value <= bookingCheckin.value) bookingCheckout.value = '';
    } else {
      bookingCheckout.min = today;
    }
  }

  checkin.addEventListener('change', syncSearchDateLimits);
  $('#booking-checkin').addEventListener('change', syncBookingDateLimits);

  const iconHeart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.7c0 5.1-8.8 10.2-8.8 10.2S3.2 13.8 3.2 8.7A4.7 4.7 0 0 1 12 6.2a4.7 4.7 0 0 1 8.8 2.5Z"/></svg>';
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const safeImageUrl = (value) => {
    try {
      const url = new URL(value, window.location.href);
      return url.protocol === 'https:' || url.protocol === 'http:'
        ? url.href
        : 'assets/stay-city.webp';
    } catch {
      return 'assets/stay-city.webp';
    }
  };

  function notify(message) {
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 3200);
  }

  function updateAccountButton() {
    const label = currentUser ? 'الحساب: ' + currentUser.email : 'الملف الشخصي';
    $('#profile-button').setAttribute('aria-label', label);
    $('#mobile-profile').setAttribute('aria-label', label);
  }

  async function loadProperties() {
    if (!db) return;
    stays = [];
    try {
      const snapshot = await db.collection('properties')
        .where('status', '==', 'published')
        .get();
      stays = snapshot.docs.map((document) => {
        const property = document.data();
        return {
          id: document.id,
          title: property.title || '',
          location: property.location || '',
          type: property.type || 'other',
          tags: Array.isArray(property.tags) ? property.tags : [],
          guests: Number(property.guests) || 1,
          beds: Number(property.beds) || 0,
          baths: Number(property.baths) || 0,
          rating: String(property.rating || ''),
          price: Number(property.price) || 0,
          currency: property.currency || 'USD',
          image: property.image || 'assets/stay-city.webp',
          label: property.label || '',
          description: property.description || '',
          sample: false
        };
      });
    } catch (error) {
      console.error('Firebase property load failed:', error);
      notify('تعذّر تحميل أماكن الإقامة من Firebase. تحقق من إعدادات Firestore والصلاحيات.');
    }
  }

  function loadAuthState() {
    if (!auth) return;
    auth.onAuthStateChanged((user) => {
      currentUser = user;
      updateAccountButton();
    }, (error) => {
      console.error('Firebase auth state failed:', error);
      notify('تعذّر تحميل حالة الحساب من Firebase.');
    });
  }

  function filteredStays() {
    const query = destination.value.trim().toLocaleLowerCase('ar');
    const minGuests = Number(guestsSelect.value || 1);
    return stays.filter((stay) => {
      const searchable = `${stay.title} ${stay.location} ${stay.type}`.toLocaleLowerCase('ar');
      return (!query || searchable.includes(query)) &&
        (activeCategory === 'all' || stay.type === activeCategory || stay.tags.includes(activeCategory)) &&
        stay.guests >= minGuests && (!onlyFavorites || saved.has(stay.id));
    });
  }

  function render() {
    const results = filteredStays();
    grid.innerHTML = results.map((stay) => `
      <article class="listing-card">
        <div class="listing-photo-wrap">
          <img class="listing-photo" src="${escapeHtml(safeImageUrl(stay.image))}" alt="${escapeHtml(stay.title)}" loading="lazy" />
          <span class="photo-tag">${escapeHtml(stay.label)}</span>
          <button class="favorite-button ${saved.has(stay.id) ? 'is-saved' : ''}" type="button" data-favorite="${escapeHtml(stay.id)}" aria-label="${saved.has(stay.id) ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}" aria-pressed="${saved.has(stay.id)}">${iconHeart}</button>
        </div>
        <div class="listing-info">
          <div class="listing-title-row"><h3 class="listing-title">${escapeHtml(stay.title)}</h3><span class="listing-rating"><span aria-hidden="true">★</span>${escapeHtml(stay.rating)}</span></div>
          <p class="listing-location">${escapeHtml(stay.location)}</p>
          <p class="listing-description">${stay.guests} ضيوف · ${stay.beds} غرف نوم · ${stay.baths} حمّام</p>
          <div class="price-row"><strong>${new Intl.NumberFormat('ar').format(stay.price)} ${escapeHtml(stay.currency || 'USD')}</strong><span>ليلة واحدة</span>${stay.sample ? '<span class="sample-price">تجريبي</span>' : ''}</div>
        </div>
        <button class="details-button" type="button" data-details="${escapeHtml(stay.id)}">عرض التفاصيل <span aria-hidden="true">←</span></button>
      </article>`).join('');
    empty.hidden = results.length > 0;
    count.textContent = results.length ? `${new Intl.NumberFormat('ar').format(results.length)} أماكن مقترحة` : 'لا توجد نتائج';
    $('#show-all').hidden = results.length === stays.length && !onlyFavorites && activeCategory === 'all' && !destination.value.trim();
  }

  function showDetails(id) {
    const stay = stays.find((item) => item.id === id);
    if (!stay) return;
    selectedStay = stay;
    $('#dialog-photo').style.backgroundImage = `url(${JSON.stringify(safeImageUrl(stay.image))})`;
    $('#dialog-location').textContent = stay.location;
    $('#dialog-title').textContent = stay.title;
    $('#dialog-description').textContent = stay.description;
    $('#dialog-facts').innerHTML = `<span>${stay.guests} ضيوف كحد أقصى</span><span>${stay.beds} غرف نوم</span><span>${stay.baths} حمّام</span>`;
    $('#dialog-price').innerHTML = `${new Intl.NumberFormat('ar').format(stay.price)} ${escapeHtml(stay.currency || 'USD')} <small>${stay.sample ? 'لليلة · سعر تجريبي' : 'لليلة'}</small>`;
    $('#open-booking').disabled = !auth || !db;
    $('#booking-availability').textContent = auth && db
      ? (stay.sample
        ? 'يمكنك إرسال طلب للمراجعة. السعر والمكان المعروضان تجريبيان ولا يوجد تأكيد أو دفع.'
        : 'يمكنك إرسال طلب للمراجعة. لا يوجد تحقق من التوفر أو تأكيد أو دفع.')
      : 'الحجز غير متاح بعد: يلزم إعداد Firebase في firebase-config.js.';
    dialog.showModal();
  }

  function openAuth() {
    if (!auth) {
      notify('لم يُضبط اتصال Firebase بعد؛ لا يمكن تسجيل الدخول الآن');
      return;
    }
    $('#auth-dialog').showModal();
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (Boolean(checkin.value) !== Boolean(checkout.value)) return notify('اختر تاريخ الوصول والمغادرة معًا');
    if (checkin.value && checkin.value < today) return notify('اختر تاريخ وصول اليوم أو بعده');
    if (checkin.value && checkout.value <= checkin.value) return notify('يجب أن يكون تاريخ المغادرة بعد تاريخ الوصول');
    render();
    if (checkin.value) notify('التواريخ للتصفية فقط؛ لا يوجد تحقق من التوفر');
    $('#listings').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  destination.addEventListener('input', render);
  guestsSelect.addEventListener('change', render);
  document.querySelectorAll('.category').forEach((button) => button.addEventListener('click', () => {
    activeCategory = button.dataset.category;
    document.querySelectorAll('.category').forEach((item) => item.classList.toggle('active', item === button));
    render();
  }));

  grid.addEventListener('click', (event) => {
    const favoriteButton = event.target.closest('[data-favorite]');
    const detailsButton = event.target.closest('[data-details]');
    if (favoriteButton) {
      const id = favoriteButton.dataset.favorite;
      saved.has(id) ? saved.delete(id) : saved.add(id);
      localStorage.setItem('masaken-favorites', JSON.stringify([...saved]));
      render();
      notify(saved.has(id) ? 'أُضيف المكان إلى المفضلة' : 'أُزيل المكان من المفضلة');
    }
    if (detailsButton) showDetails(detailsButton.dataset.details);
  });

  function toggleFavorites() {
    onlyFavorites = !onlyFavorites;
    favoritesFilter.classList.toggle('active', onlyFavorites);
    favoritesFilter.innerHTML = `<span aria-hidden="true">${onlyFavorites ? '♥' : '♡'}</span> ${onlyFavorites ? 'كل الأماكن' : 'المفضلة فقط'}`;
    $('#listings').scrollIntoView({ behavior: 'smooth', block: 'start' });
    render();
  }
  favoritesFilter.addEventListener('click', toggleFavorites);
  $('#mobile-favorites').addEventListener('click', toggleFavorites);

  $('#clear-filters').addEventListener('click', () => {
    destination.value = '';
    guestsSelect.value = '1';
    activeCategory = 'all';
    onlyFavorites = false;
    favoritesFilter.classList.remove('active');
    favoritesFilter.innerHTML = '<span aria-hidden="true">♡</span> المفضلة فقط';
    document.querySelectorAll('.category').forEach((item) => item.classList.toggle('active', item.dataset.category === 'all'));
    render();
  });
  $('#reset-search').addEventListener('click', () => $('#clear-filters').click());
  $('#show-all').addEventListener('click', () => {
    $('#clear-filters').click();
    notify(db ? 'تُعرض الآن جميع أماكن الإقامة المنشورة' : 'تُعرض الآن جميع الأمثلة التجريبية');
  });
  $('#profile-button').addEventListener('click', openAuth);
  $('#mobile-profile').addEventListener('click', openAuth);
  $('#dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  document.querySelectorAll('[data-close-dialog]').forEach((button) => button.addEventListener('click', () => $('#' + button.dataset.closeDialog).close()));

  $('#sign-in-button').addEventListener('click', async (event) => {
    event.preventDefault();
    if (!auth) return notify('اتصال Firebase غير مضبوط');
    const email = $('#auth-email').value.trim();
    const password = $('#auth-password').value;
    if (!email || !password) return notify('أدخل البريد الإلكتروني وكلمة المرور');
    try {
      await auth.signInWithEmailAndPassword(email, password);
      $('#auth-dialog').close();
      notify('تم تسجيل الدخول');
    } catch (error) {
      notify(error.message);
    }
  });

  $('#sign-up-button').addEventListener('click', async () => {
    if (!auth) return notify('اتصال Firebase غير مضبوط');
    const email = $('#auth-email').value.trim();
    const password = $('#auth-password').value;
    if (!email || password.length < 8) return notify('أدخل بريدًا صالحًا وكلمة مرور من 8 أحرف على الأقل');
    try {
      const credential = await auth.createUserWithEmailAndPassword(email, password);
      await db.collection('profiles').doc(credential.user.uid).set({
        user_id: credential.user.uid,
        email: credential.user.email,
        display_name: '',
        created_at: firebaseLib.firestore.FieldValue.serverTimestamp(),
        updated_at: firebaseLib.firestore.FieldValue.serverTimestamp()
      });
      $('#auth-dialog').close();
      notify('تم إنشاء الحساب وتسجيل الدخول');
    } catch (error) {
      console.error('Firebase sign-up failed:', error);
      notify(error.message);
    }
  });

  $('#open-booking').addEventListener('click', () => {
    if (!auth || !db || !selectedStay) return;
    if (!currentUser) {
      dialog.close();
      notify('سجّل الدخول أولًا لإرسال طلب الحجز');
      openAuth();
      return;
    }
    dialog.close();
    $('#booking-property').textContent = `${selectedStay.title} — السعر المعروض توضيحي`;
    $('#booking-checkin').value = checkin.value;
    $('#booking-checkout').value = checkout.value;
    $('#booking-guests').value = String(Math.min(Number(guestsSelect.value || 1), selectedStay.guests));
    syncBookingDateLimits();
    $('#booking-dialog').showModal();
  });

  $('#booking-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!auth || !db || !currentUser || !selectedStay) return notify('سجّل الدخول ثم أعد المحاولة');
    const arrival = $('#booking-checkin').value;
    const departure = $('#booking-checkout').value;
    const guestCount = Number($('#booking-guests').value);
    if (arrival < today) return notify('اختر تاريخ وصول اليوم أو بعده');
    if (departure <= arrival) return notify('يجب أن يكون تاريخ المغادرة بعد تاريخ الوصول');
    if (guestCount > selectedStay.guests) return notify('عدد الضيوف يتجاوز السعة الموضحة للمكان');
    const button = $('#submit-booking');
    button.disabled = true;
    button.textContent = 'جارٍ إرسال الطلب…';
    try {
      await db.collection('bookings').add({
        guest_id: currentUser.uid,
        property_ref: selectedStay.id,
        check_in: arrival,
        check_out: departure,
        guest_count: guestCount,
        customer_note: $('#booking-note').value.trim() || null,
        status: 'pending_review',
        created_at: firebaseLib.firestore.FieldValue.serverTimestamp(),
        updated_at: firebaseLib.firestore.FieldValue.serverTimestamp()
      });
      $('#booking-dialog').close();
      dialog.close();
      $('#booking-note').value = '';
      notify('وصل طلبك للمراجعة. هذا ليس تأكيدًا للحجز أو الدفع.');
    } catch (error) {
      console.error('Booking submission failed:', error);
      notify('تعذّر إرسال الطلب. تحقق من إعداد Firebase وحاول مجددًا.');
    } finally {
      button.disabled = false;
      button.textContent = 'إرسال طلب الحجز';
    }
  });

  // Progressive Web App installation is offered only when the browser supports it.
  let deferredInstallPrompt = null;
  const installButton = $('#install-app');
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    installButton.hidden = false;
  });
  installButton.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installButton.hidden = true;
    if (choice?.outcome === 'accepted') notify('بدأ تثبيت WASL على جهازك');
  });
  window.addEventListener('appinstalled', () => {
    installButton.hidden = true;
    deferredInstallPrompt = null;
    notify('تم تثبيت WASL بنجاح');
  });

  if (firebaseInitError) notify('تعذّر تهيئة Firebase؛ تحقق من firebase-config.js.');
  loadAuthState();
  loadProperties().finally(render);
  updateAccountButton();
  if (!db) render();
})();
