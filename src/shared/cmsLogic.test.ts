import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDirectionsUrl,
  buildMapEmbedUrl,
  countMilestones,
  formatFocalPoint,
  parseSeasonStartYear,
  reorderItems,
  sanitizeSafeUrl,
  sanitizeSiteContent,
  sortMilestonesChronologically,
  t,
} from './cmsLogic';
import fs from 'node:fs';
import path from 'node:path';
import {
  CLUB_PHOTOS,
  createDefaultSiteContent,
  OFFICIAL_CLUB_NAME,
  OFFICIAL_CREST_URL,
  OFFICIAL_EMAIL,
  OFFICIAL_INSTAGRAM_HANDLE,
  OFFICIAL_INSTAGRAM_URL,
  OFFICIAL_MOTTO_LINE_1,
  OFFICIAL_MOTTO_LINE_2,
  OFFICIAL_PHOTOGRAPHER_INSTAGRAM_URL,
  OFFICIAL_PHOTOGRAPHER_PHOTO_URL,
} from './defaultContent';
import {
  clearImageSlotInContent,
  collectAllImageSlots,
  updateImageSlotInContent,
} from './imageRegistry';

test('t() resolves active language with Catalan fallback', () => {
  assert.equal(t({ ca: 'PALMARÈS', es: 'PALMARÉS' }, 'ca'), 'PALMARÈS');
  assert.equal(t({ ca: 'PALMARÈS', es: 'PALMARÉS' }, 'es'), 'PALMARÉS');
  assert.equal(t(undefined, 'ca'), '');
});

test('sanitizeSafeUrl() allows https, http, and root-relative paths while blocking XSS schemes', () => {
  assert.equal(
    sanitizeSafeUrl('https://www.instagram.com/jovesdevidrerescfs/'),
    'https://www.instagram.com/jovesdevidrerescfs/'
  );
  assert.equal(sanitizeSafeUrl('/uploads/photo-1.webp'), '/uploads/photo-1.webp');
  assert.equal(sanitizeSafeUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeSafeUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(sanitizeSafeUrl('//evil.example/payload.js'), '');
});

test('formatFocalPoint() clamps out-of-range coordinates safely', () => {
  assert.equal(formatFocalPoint(50, 25), '50% 25%');
  assert.equal(formatFocalPoint(-20, 150), '0% 100%');
  assert.equal(formatFocalPoint(undefined, undefined), '50% 50%');
});

test('reorderItems() moves gallery items immutably and handles invalid indices', () => {
  const original = ['a', 'b', 'c', 'd'];
  assert.deepEqual(reorderItems(original, 0, 2), ['b', 'c', 'a', 'd']);
  assert.deepEqual(reorderItems(original, 3, 1), ['a', 'd', 'b', 'c']);
  assert.deepEqual(reorderItems(original, -1, 2), ['a', 'b', 'c', 'd']);
  assert.deepEqual(original, ['a', 'b', 'c', 'd']);
});

test('sanitizeSiteContent() enforces immutable Catalan motto, official defaults, and safe sponsor URLs', () => {
  const defaults = createDefaultSiteContent();
  assert.equal(defaults.general.crestUrl, OFFICIAL_CREST_URL);
  assert.equal(defaults.general.contactEmail, OFFICIAL_EMAIL);
  assert.equal(defaults.general.instagramHandle, OFFICIAL_INSTAGRAM_HANDLE);
  assert.equal(defaults.general.instagramUrl, OFFICIAL_INSTAGRAM_URL);

  const mutated = {
    ...defaults,
    general: {
      ...defaults.general,
      clubName: 'Tampered Club',
      mottoLine1: 'Changed Motto',
      mottoLine2: 'Changed Line 2',
      instagramUrl: 'javascript:alert(1)',
    },
    clubPage: {
      ...defaults.clubPage,
      sponsors: [
        {
          id: 'sp-test',
          name: 'Sponsor Test',
          tier: { ca: 'Col·laborador', es: 'Colaborador' },
          websiteUrl: 'javascript:void(0)',
          logoUrl: '/uploads/logo.png',
        },
      ],
    },
  };

  const sanitized = sanitizeSiteContent(mutated);
  assert.equal(sanitized.general.clubName, OFFICIAL_CLUB_NAME);
  assert.equal(sanitized.general.mottoLine1, OFFICIAL_MOTTO_LINE_1);
  assert.equal(sanitized.general.mottoLine2, OFFICIAL_MOTTO_LINE_2);
  assert.equal(sanitized.general.instagramUrl, defaults.general.instagramUrl);
  assert.equal(sanitized.clubPage.sponsors[0].websiteUrl, '');
  assert.equal(sanitized.clubPage.sponsors[0].logoUrl, '/uploads/logo.png');
});

test('countMilestones() tallies titles, promotions, and categories accurately', () => {
  const defaults = createDefaultSiteContent();
  const counts = countMilestones(defaults.palmaresPage.milestones);
  assert.deepEqual(counts, { titles: 2, promotions: 1, categories: 1 });
});

test('buildDirectionsUrl() builds valid Google Maps directions link and blocks unsafe URIs', () => {
  const fallback = buildDirectionsUrl('Pavelló Municipal de Vidreres, Girona');
  assert.ok(fallback.startsWith('https://www.google.com/maps/dir/?api=1&destination='));
  const safeDirect = buildDirectionsUrl('Pavelló', 'https://maps.google.com/?cid=123');
  assert.equal(safeDirect, 'https://maps.google.com/?cid=123');
  const blocked = buildDirectionsUrl('Pavelló', 'javascript:alert(1)');
  assert.ok(blocked.startsWith('https://www.google.com/maps/dir/?api=1&destination='));
});

test('buildMapEmbedUrl() builds keyless localized embed URL without API keys', () => {
  const caUrl = buildMapEmbedUrl('Pavelló Municipal de Vidreres, Girona', 'ca');
  assert.ok(caUrl.startsWith('https://maps.google.com/maps?q='));
  assert.ok(caUrl.includes('&hl=ca&output=embed'));
  assert.ok(!caUrl.includes('key='));
  const esFallback = buildMapEmbedUrl('   ', 'es');
  assert.ok(esFallback.includes(encodeURIComponent('Pavelló Municipal de Vidreres, Girona')));
  assert.ok(esFallback.includes('&hl=es&output=embed'));
});

test('imageRegistry collects all website slots and updates/clears them immutably', () => {
  const initial = createDefaultSiteContent();
  const slots = collectAllImageSlots(initial);
  assert.ok(slots.length >= 30, `expected >= 30 slots, got ${slots.length}`);
  assert.ok(slots.some((s) => s.key === 'general.crest'));
  assert.ok(slots.some((s) => s.key === 'club.hero'));
  assert.ok(slots.some((s) => s.key === 'vidreres.closing'));

  const updated = updateImageSlotInContent(initial, 'club.hero', {
    url: '/uploads/new-hero.webp',
    focalX: 30,
    focalY: 70,
  });
  assert.equal(updated.clubPage.heroPhoto.url, '/uploads/new-hero.webp');
  assert.equal(updated.clubPage.heroPhoto.focalX, 30);
  assert.equal(updated.clubPage.heroPhoto.focalY, 70);
  assert.equal(updated.clubPage.heroPhoto.isProvisional, false);
  assert.notEqual(initial.clubPage.heroPhoto.url, '/uploads/new-hero.webp');

  const initialGalleryCount = updated.clubPage.gallery.length;
  const firstGalId = updated.clubPage.gallery[0].id;
  const removed = clearImageSlotInContent(updated, `club.gallery.${firstGalId}`, true);
  assert.equal(removed.clubPage.gallery.length, initialGalleryCount - 1);

  const clearedHero = clearImageSlotInContent(updated, 'club.hero', false);
  assert.equal(clearedHero.clubPage.heroPhoto.url, '');
});

test('default squad has goalkeeper #21, pivot #17, and 3 ordered coaching staff members in CA/ES', () => {
  const content = createDefaultSiteContent();
  const { players, staff } = content.clubPage.team;

  assert.deepEqual(
    players.map((p) => p.dorsal),
    ['21', '15', '9', '17']
  );
  assert.equal(players[0].position.ca, 'Porter');
  assert.equal(players[0].position.es, 'Portero');
  assert.equal(players[3].position.ca, 'Ala / Pivot');
  assert.equal(players[3].position.es, 'Ala / Pívot');

  assert.equal(staff.length, 3);
  assert.deepEqual(
    staff.map((m) => m.role.ca),
    ['Primer entrenador', 'Segon entrenador', 'Delegat']
  );
  assert.deepEqual(
    staff.map((m) => m.role.es),
    ['Primer entrenador', 'Segundo entrenador', 'Delegado']
  );

  const slots = collectAllImageSlots(content);
  assert.ok(slots.some((s) => s.key === 'equip.staff.staff-slot-1'));
  assert.ok(slots.some((s) => s.key === 'equip.staff.staff-slot-2'));
  assert.ok(slots.some((s) => s.key === 'equip.staff.staff-slot-3'));
});

test('all 57 distinct club photographs plus crest are integrated with zero duplicates, zero provisional, and zero missing files', () => {
  const content = createDefaultSiteContent();
  const slots = collectAllImageSlots(content);
  const iconBackedSocisSlots = new Set([
    'socis.benefit.benefit-bufanda',
    'socis.benefit.benefit-samarreta',
    'socis.benefit.benefit-carnet',
    'socis.benefit.benefit-catering',
    'socis.benefit.benefit-info',
    'socis.benefit.benefit-esdeveniments',
  ]);
  const requiredPhotoSlots = slots.filter(
    (s) => !s.key.startsWith('sponsor.') && !iconBackedSocisSlots.has(s.key)
  );

  const emptyPhotoSlots = requiredPhotoSlots.filter((s) => !s.url);
  assert.deepEqual(
    emptyPhotoSlots.map((s) => s.key),
    [],
    'Every required photo slot should have a real club photo assigned'
  );

  const provisionalSlots = requiredPhotoSlots.filter(
    (s) => s.url.includes('provisional_') || s.isProvisional
  );
  assert.deepEqual(
    provisionalSlots.map((s) => s.key),
    [],
    'Zero provisional images should remain in default content'
  );

  const photoSlotsOnly = requiredPhotoSlots.filter((s) => s.key !== 'general.crest');
  const seenUrls = new Map<string, string[]>();
  for (const s of photoSlotsOnly) {
    const list = seenUrls.get(s.url) || [];
    list.push(s.key);
    seenUrls.set(s.url, list);
  }
  const duplicated = Array.from(seenUrls.entries()).filter(([, keys]) => keys.length > 1);
  assert.deepEqual(
    duplicated,
    [],
    `No photograph may be repeated across sections; duplicates: ${JSON.stringify(duplicated)}`
  );

  const allClubPhotos = Object.values(CLUB_PHOTOS);
  assert.equal(allClubPhotos.length, 57, 'Expected all 57 distinct attached club photos');
  const missingPhotos = allClubPhotos.filter((url) => !seenUrls.has(url));
  assert.deepEqual(
    missingPhotos,
    [],
    `All 57 distinct photos must be rendered in the site; missing: ${missingPhotos.join(', ')}`
  );

  const galleryCategories = new Set(content.clubPage.gallery.map((g) => g.category));
  for (const cat of [
    'partits',
    'celebracions',
    'entrenaments',
    'aficio',
    'vestidor',
    'historiques',
    'amics',
  ]) {
    assert.ok(galleryCategories.has(cat as never), `Gallery should include category ${cat}`);
  }

  for (const url of [OFFICIAL_CREST_URL, ...allClubPhotos]) {
    const diskPath = path.join(process.cwd(), 'public', url.replace(/^\/+/, ''));
    assert.ok(fs.existsSync(diskPath), `Expected asset file on disk: ${diskPath}`);
  }
});

test('sortMilestonesChronologically() orders Palmarès seasons oldest-to-newest with 2021/2022 right below 2014/2015', () => {
  assert.equal(parseSeasonStartYear('2014/2015'), 2014);
  assert.equal(parseSeasonStartYear('2021-2022'), 2021);
  assert.equal(parseSeasonStartYear('2025/2026'), 2025);
  assert.equal(parseSeasonStartYear(''), Number.POSITIVE_INFINITY);

  const defaults = createDefaultSiteContent();
  const base = defaults.palmaresPage.milestones;
  const ms2014 = { ...base[0], id: 'ms-1415', season: '2014/2015' };
  const ms2025 = { ...base[2], id: 'ms-2526', season: '2025/2026' };
  const ms2026 = { ...base[3], id: 'ms-2627', season: '2026/2027' };
  const ms2021 = {
    ...base[1],
    id: 'ms-2122',
    season: '2021/2022',
    mainPhoto: { ...base[1].mainPhoto, url: '/uploads/test-2122.jpg' },
  };

  const unordered = [ms2014, ms2025, ms2026, ms2021];
  const sorted = sortMilestonesChronologically(unordered);

  assert.deepEqual(
    sorted.map((m) => m.season),
    ['2014/2015', '2021/2022', '2025/2026', '2026/2027']
  );
  assert.equal(sorted[1].id, 'ms-2122');
  assert.equal(sorted[1].mainPhoto.url, '/uploads/test-2122.jpg');
  // Original array remains unmutated
  assert.equal(unordered[3].season, '2021/2022');

  // sanitizeSiteContent also enforces chronological order end-to-end
  const sanitized = sanitizeSiteContent({
    ...defaults,
    palmaresPage: {
      ...defaults.palmaresPage,
      milestones: unordered,
    },
  });
  assert.deepEqual(
    sanitized.palmaresPage.milestones.map((m) => m.season),
    ['2014/2015', '2021/2022', '2025/2026', '2026/2027']
  );
  assert.equal(sanitized.palmaresPage.milestones[1].mainPhoto.url, '/uploads/test-2122.jpg');
});

test('Vidreres photographer tribute (Stanis) has exact CA/ES copy, Instagram URL, attached Stanis photo, and editable slot', () => {
  const content = createDefaultSiteContent();
  const { photographer } = content.vidreresPage;

  assert.equal(photographer.title.ca, 'EL MILLOR DARRERE LA CÀMERA');
  assert.equal(photographer.title.es, 'EL MEJOR DETRÁS DE LA CÁMARA');
  assert.equal(
    photographer.text.ca,
    "Darrere de cada gran record hi ha algú capaç de capturar-lo. Nosaltres tenim la sort de comptar amb l'Stanis, el nostre fotògraf, que immortalitza la passió, l'amistat i el Rock & Roll dels Joves. Per nosaltres, senzillament, el millor."
  );
  assert.equal(
    photographer.text.es,
    'Detrás de cada gran recuerdo hay alguien capaz de capturarlo. Nosotros tenemos la suerte de contar con Stanis, nuestro fotógrafo, que inmortaliza la pasión, la amistad y el Rock & Roll de los Joves. Para nosotros, sencillamente, el mejor.'
  );
  assert.equal(photographer.instagramUrl, OFFICIAL_PHOTOGRAPHER_INSTAGRAM_URL);
  assert.equal(photographer.photo.url, OFFICIAL_PHOTOGRAPHER_PHOTO_URL);
  assert.equal(photographer.photo.isProvisional, false);

  const slots = collectAllImageSlots(content);
  assert.ok(slots.some((s) => s.key === 'vidreres.photographer'));

  const updated = updateImageSlotInContent(content, 'vidreres.photographer', {
    url: '/uploads/stanis-portrait.jpg',
    focalX: 48,
    focalY: 22,
  });
  assert.equal(updated.vidreresPage.photographer.photo.url, '/uploads/stanis-portrait.jpg');
  assert.equal(updated.vidreresPage.photographer.photo.isProvisional, false);

  // sanitizeSiteContent hydrates photographer when loading older saved DB snapshots
  const legacyContent = {
    ...content,
    vidreresPage: {
      ...content.vidreresPage,
      photographer: undefined,
    },
  };
  const hydrated = sanitizeSiteContent(legacyContent);
  assert.equal(hydrated.vidreresPage.photographer.instagramUrl, OFFICIAL_PHOTOGRAPHER_INSTAGRAM_URL);
  assert.equal(hydrated.vidreresPage.photographer.title.ca, 'EL MILLOR DARRERE LA CÀMERA');
});

test('Socis page has exact CA/ES copy, 20 € / ANY price, 6 privileges, real photos, and editable CMS slots', () => {
  const content = createDefaultSiteContent();
  assert.equal(content.nav.socis.ca, 'SOCIS');
  assert.equal(content.nav.socis.es, 'SOCIOS');

  const { socisPage } = content;
  assert.equal(`${socisPage.heroTitleLine1.ca} ${socisPage.heroTitleLine2.ca}`, 'MÉS QUE UN SOCI, PART DE LA FAMÍLIA.');
  assert.equal(socisPage.meaningTitle.ca, 'QUÈ SIGNIFICA SER SOCI?');
  assert.equal(socisPage.priceValue, '20 €');
  assert.equal(socisPage.pricePeriod.ca, '/ ANY');
  assert.equal(socisPage.pricePeriod.es, '/ AÑO');
  assert.equal(socisPage.benefits.length, 6);
  assert.deepEqual(
    socisPage.benefits.map((b) => b.title.ca),
    [
      'BUFANDA DEL CLUB',
      'SAMARRETA «SOCI»',
      'CARNET DIGITAL',
      'CÀTERING GRATUÏT',
      'INFORMACIÓ EXCLUSIVA',
      'ESDEVENIMENTS AMB PRIVILEGIS',
    ]
  );
  assert.equal(socisPage.ctaLine1.ca, 'EL MILLOR EQUIP ÉS LA FAMÍLIA.');
  assert.equal(socisPage.ctaLine2.ca, "20 € L'ANY. UN SENTIMENT PER SEMPRE.");
  assert.equal(socisPage.ctaButton.ca, 'FES-TE SOCI');
  assert.equal(socisPage.ctaButton.es, 'HAZTE SOCIO');

  const slots = collectAllImageSlots(content);
  assert.ok(slots.some((s) => s.key === 'socis.hero'));
  assert.ok(slots.some((s) => s.key === 'socis.benefit.benefit-bufanda'));
  assert.ok(slots.some((s) => s.key === 'socis.benefit.benefit-samarreta'));
  assert.ok(slots.some((s) => s.key === 'socis.benefit.benefit-carnet'));

  const updated = updateImageSlotInContent(content, 'socis.benefit.benefit-carnet', {
    url: '/uploads/carnet-digital.png',
    focalX: 50,
    focalY: 40,
  });
  const updatedCarnet = updated.socisPage.benefits.find((b) => b.id === 'benefit-carnet');
  assert.equal(updatedCarnet?.photo.url, '/uploads/carnet-digital.png');
  assert.equal(updatedCarnet?.photo.objectFit, 'cover');

  // Legacy DB snapshot without socisPage or nav.socis hydrates cleanly
  const legacy = {
    ...content,
    nav: {
      club: content.nav.club,
      palmares: content.nav.palmares,
      historia: content.nav.historia,
      vidreres: content.nav.vidreres,
    },
    socisPage: undefined,
  };
  const hydrated = sanitizeSiteContent(legacy);
  assert.equal(hydrated.nav.socis.ca, 'SOCIS');
  assert.equal(hydrated.socisPage.benefits.length, 6);
  assert.equal(hydrated.socisPage.priceValue, '20 €');
});

test('legal pages include bilingual Avís Legal, Política de Privacitat, and Política de Cookies', () => {
  const content = createDefaultSiteContent();
  assert.equal(content.legal.legalNoticeTitle.ca, 'Avís Legal');
  assert.equal(content.legal.legalNoticeTitle.es, 'Aviso Legal');
  assert.equal(content.legal.privacyTitle.ca, 'Política de Privacitat');
  assert.equal(content.legal.privacyTitle.es, 'Política de Privacidad');
  assert.equal(content.legal.cookiesTitle.ca, 'Política de Cookies');
  assert.equal(content.legal.cookiesTitle.es, 'Política de Cookies');
  assert.ok(content.legal.cookiesBody.ca.includes('localStorage'));
  assert.ok(content.legal.cookiesBody.es.includes('localStorage'));

  // Legacy snapshot missing cookies fields hydrates cleanly
  const hydrated = sanitizeSiteContent({
    ...content,
    legal: {
      legalNoticeTitle: content.legal.legalNoticeTitle,
      legalNoticeBody: content.legal.legalNoticeBody,
      privacyTitle: content.legal.privacyTitle,
      privacyBody: content.legal.privacyBody,
    },
  });
  assert.equal(hydrated.legal.cookiesTitle.ca, 'Política de Cookies');
  assert.ok(hydrated.legal.cookiesBody.es.length > 50);
});



