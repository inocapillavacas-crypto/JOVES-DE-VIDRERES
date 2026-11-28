import type { PhotoSlot, SiteContent } from './types';

export type ImageSectionGroup =
  | 'general'
  | 'club'
  | 'equip'
  | 'palmares'
  | 'historia'
  | 'vidreres'
  | 'socis'
  | 'patrocinadors';

export interface ImageSlotDescriptor {
  key: string;
  section: ImageSectionGroup;
  title: string;
  aspectHint: 'wide' | 'landscape' | 'portrait' | 'square' | 'logo';
  url: string;
  focalX: number;
  focalY: number;
  isProvisional: boolean;
  grayscale?: boolean;
  removableFromList?: boolean;
}

function makeSlotEntry(
  key: string,
  section: ImageSectionGroup,
  title: string,
  photo: PhotoSlot,
  removableFromList = false
): ImageSlotDescriptor {
  return {
    key,
    section,
    title,
    aspectHint: photo.aspect || 'landscape',
    url: photo.url || '',
    focalX: photo.focalX ?? 50,
    focalY: photo.focalY ?? 50,
    isProvisional: Boolean(photo.isProvisional),
    grayscale: Boolean(photo.grayscale),
    removableFromList,
  };
}

/**
 * Collects every editable image slot across the entire website into a single centralized catalog.
 */
export function collectAllImageSlots(content: SiteContent): ImageSlotDescriptor[] {
  const slots: ImageSlotDescriptor[] = [];

  // General
  slots.push({
    key: 'general.crest',
    section: 'general',
    title: 'Escut oficial del club',
    aspectHint: 'logo',
    url: content.general.crestUrl || '',
    focalX: 50,
    focalY: 50,
    isProvisional: false,
  });

  // Club
  slots.push(makeSlotEntry('club.hero', 'club', 'Portada Principal · Club', content.clubPage.heroPhoto));
  content.clubPage.aboutPhotos.forEach((p, idx) => {
    slots.push(
      makeSlotEntry(
        `club.about.${idx}`,
        'club',
        idx === 0 ? 'Qui som? · Fotografia antiga (2004)' : 'Qui som? · Fotografia actual',
        p
      )
    );
  });
  content.clubPage.values.forEach((v, idx) => {
    slots.push(makeSlotEntry(`club.value.${idx}`, 'club', `Valor · ${v.title}`, v.photo));
  });
  content.clubPage.gallery.forEach((p, idx) => {
    slots.push(
      makeSlotEntry(
        `club.gallery.${p.id}`,
        'club',
        `Galeria Club #${idx + 1} (${p.category || 'general'})`,
        p,
        true
      )
    );
  });
  slots.push(
    makeSlotEntry('club.social', 'club', 'Xarxes Socials · Fons Instagram', content.clubPage.socialPhoto)
  );

  // Equip
  slots.push(
    makeSlotEntry('equip.team', 'equip', `Foto Oficial Equip (${content.clubPage.team.season})`, content.clubPage.team.teamPhoto)
  );
  content.clubPage.team.players.forEach((player) => {
    slots.push(
      makeSlotEntry(
        `equip.player.${player.id}`,
        'equip',
        `Jugador #${player.dorsal} · ${player.name}`,
        player.photo
      )
    );
  });
  content.clubPage.team.staff.forEach((member) => {
    slots.push(
      makeSlotEntry(`equip.staff.${member.id}`, 'equip', `Cos Tècnic · ${member.name}`, member.photo)
    );
  });

  // Palmarès
  slots.push(
    makeSlotEntry('palmares.hero', 'palmares', 'Portada Palmarès', content.palmaresPage.heroPhoto)
  );
  content.palmaresPage.milestones.forEach((ms) => {
    slots.push(
      makeSlotEntry(
        `palmares.milestone.${ms.id}.main`,
        'palmares',
        `${ms.season} · ${ms.title.ca}`,
        ms.mainPhoto
      )
    );
    ms.gallery.forEach((gp, idx) => {
      slots.push(
        makeSlotEntry(
          `palmares.milestone.${ms.id}.gallery.${gp.id}`,
          'palmares',
          `${ms.season} · Galeria #${idx + 1}`,
          gp,
          true
        )
      );
    });
  });

  // Història
  slots.push(
    makeSlotEntry('historia.heroArchive', 'historia', 'Portada Història · Arxiu 2004', content.historiaPage.heroArchivePhoto)
  );
  slots.push(
    makeSlotEntry('historia.heroCurrent', 'historia', 'Portada Història · Actualitat', content.historiaPage.heroCurrentPhoto)
  );
  content.historiaPage.entries.forEach((entry) => {
    slots.push(
      makeSlotEntry(
        `historia.entry.${entry.id}`,
        'historia',
        `Cronologia · ${entry.yearLabel} (${entry.title.ca})`,
        entry.photo
      )
    );
  });

  // Vidreres
  slots.push(
    makeSlotEntry('vidreres.hero', 'vidreres', 'Portada Panoràmica Vidreres', content.vidreresPage.heroPhoto)
  );
  slots.push(
    makeSlotEntry('vidreres.connection', 'vidreres', 'Vidreres i els Joves', content.vidreresPage.connectionPhoto)
  );
  content.vidreresPage.pavelloPhotos.forEach((p, idx) => {
    slots.push(
      makeSlotEntry(`vidreres.pavello.${idx}`, 'vidreres', `El Pavelló · Foto #${idx + 1}`, p)
    );
  });
  content.vidreresPage.peoplePhotos.forEach((p, idx) => {
    slots.push(
      makeSlotEntry(`vidreres.people.${idx}`, 'vidreres', `La Nostra Gent · Foto #${idx + 1}`, p)
    );
  });
  content.vidreresPage.activities.forEach((act) => {
    slots.push(
      makeSlotEntry(`vidreres.activity.${act.id}`, 'vidreres', `Activitat · ${act.title.ca}`, act.photo)
    );
  });
  content.vidreresPage.gallery.forEach((p, idx) => {
    slots.push(
      makeSlotEntry(`vidreres.gallery.${p.id}`, 'vidreres', `Galeria Vidreres #${idx + 1}`, p, true)
    );
  });
  slots.push(
    makeSlotEntry(
      'vidreres.photographer',
      'vidreres',
      `El nostre fotògraf · ${content.vidreresPage.photographer.name || 'Stanis'}`,
      content.vidreresPage.photographer.photo
    )
  );
  slots.push(
    makeSlotEntry('vidreres.closing', 'vidreres', 'Banner Tancament · Som Vidreres', content.vidreresPage.closingPhoto)
  );

  // Socis
  slots.push(
    makeSlotEntry('socis.hero', 'socis', 'Portada Socis · Part de la família', content.socisPage.heroPhoto)
  );
  content.socisPage.benefits.forEach((benefit) => {
    slots.push(
      makeSlotEntry(
        `socis.benefit.${benefit.id}`,
        'socis',
        `Socis · ${benefit.title.ca}`,
        benefit.photo
      )
    );
  });

  // Patrocinadors
  content.clubPage.sponsors.forEach((sp) => {
    slots.push({
      key: `sponsor.${sp.id}`,
      section: 'patrocinadors',
      title: `Logotip · ${sp.name}`,
      aspectHint: 'logo',
      url: sp.logoUrl || '',
      focalX: 50,
      focalY: 50,
      isProvisional: Boolean(sp.isProvisional),
    });
  });

  return slots;
}

function patchPhoto(photo: PhotoSlot, patch: Partial<PhotoSlot>): PhotoSlot {
  const urlChanged = patch.url !== undefined && patch.url !== photo.url;
  return {
    ...photo,
    ...patch,
    objectFit:
      patch.objectFit !== undefined
        ? patch.objectFit
        : urlChanged
        ? 'cover'
        : photo.objectFit,
    isProvisional:
      patch.isProvisional !== undefined
        ? patch.isProvisional
        : patch.url
        ? false
        : photo.isProvisional,
  };
}

/**
 * Immutably updates any image slot anywhere in SiteContent by its centralized slot key.
 */
export function updateImageSlotInContent(
  content: SiteContent,
  slotKey: string,
  patch: Partial<PhotoSlot>
): SiteContent {
  if (slotKey === 'general.crest') {
    return {
      ...content,
      general: { ...content.general, crestUrl: patch.url ?? content.general.crestUrl },
    };
  }
  if (slotKey === 'club.hero') {
    return {
      ...content,
      clubPage: { ...content.clubPage, heroPhoto: patchPhoto(content.clubPage.heroPhoto, patch) },
    };
  }
  if (slotKey.startsWith('club.about.')) {
    const idx = Number(slotKey.split('.')[2]);
    return {
      ...content,
      clubPage: {
        ...content.clubPage,
        aboutPhotos: content.clubPage.aboutPhotos.map((p, i) => (i === idx ? patchPhoto(p, patch) : p)),
      },
    };
  }
  if (slotKey.startsWith('club.value.')) {
    const idx = Number(slotKey.split('.')[2]);
    return {
      ...content,
      clubPage: {
        ...content.clubPage,
        values: content.clubPage.values.map((v, i) =>
          i === idx ? { ...v, photo: patchPhoto(v.photo, patch) } : v
        ),
      },
    };
  }
  if (slotKey.startsWith('club.gallery.')) {
    const id = slotKey.slice('club.gallery.'.length);
    return {
      ...content,
      clubPage: {
        ...content.clubPage,
        gallery: content.clubPage.gallery.map((p) => (p.id === id ? patchPhoto(p, patch) : p)),
      },
    };
  }
  if (slotKey === 'club.social') {
    return {
      ...content,
      clubPage: { ...content.clubPage, socialPhoto: patchPhoto(content.clubPage.socialPhoto, patch) },
    };
  }
  if (slotKey === 'equip.team') {
    return {
      ...content,
      clubPage: {
        ...content.clubPage,
        team: { ...content.clubPage.team, teamPhoto: patchPhoto(content.clubPage.team.teamPhoto, patch) },
      },
    };
  }
  if (slotKey.startsWith('equip.player.')) {
    const id = slotKey.slice('equip.player.'.length);
    return {
      ...content,
      clubPage: {
        ...content.clubPage,
        team: {
          ...content.clubPage.team,
          players: content.clubPage.team.players.map((pl) =>
            pl.id === id ? { ...pl, photo: patchPhoto(pl.photo, patch) } : pl
          ),
        },
      },
    };
  }
  if (slotKey.startsWith('equip.staff.')) {
    const id = slotKey.slice('equip.staff.'.length);
    return {
      ...content,
      clubPage: {
        ...content.clubPage,
        team: {
          ...content.clubPage.team,
          staff: content.clubPage.team.staff.map((st) =>
            st.id === id ? { ...st, photo: patchPhoto(st.photo, patch) } : st
          ),
        },
      },
    };
  }
  if (slotKey === 'palmares.hero') {
    return {
      ...content,
      palmaresPage: { ...content.palmaresPage, heroPhoto: patchPhoto(content.palmaresPage.heroPhoto, patch) },
    };
  }
  if (slotKey.startsWith('palmares.milestone.')) {
    const rest = slotKey.slice('palmares.milestone.'.length);
    if (rest.endsWith('.main')) {
      const msId = rest.slice(0, -'.main'.length);
      return {
        ...content,
        palmaresPage: {
          ...content.palmaresPage,
          milestones: content.palmaresPage.milestones.map((ms) =>
            ms.id === msId ? { ...ms, mainPhoto: patchPhoto(ms.mainPhoto, patch) } : ms
          ),
        },
      };
    }
    const marker = '.gallery.';
    const markerIdx = rest.indexOf(marker);
    if (markerIdx !== -1) {
      const msId = rest.slice(0, markerIdx);
      const photoId = rest.slice(markerIdx + marker.length);
      return {
        ...content,
        palmaresPage: {
          ...content.palmaresPage,
          milestones: content.palmaresPage.milestones.map((ms) =>
            ms.id === msId
              ? {
                  ...ms,
                  gallery: ms.gallery.map((gp) => (gp.id === photoId ? patchPhoto(gp, patch) : gp)),
                }
              : ms
          ),
        },
      };
    }
  }
  if (slotKey === 'historia.heroArchive') {
    return {
      ...content,
      historiaPage: {
        ...content.historiaPage,
        heroArchivePhoto: patchPhoto(content.historiaPage.heroArchivePhoto, patch),
      },
    };
  }
  if (slotKey === 'historia.heroCurrent') {
    return {
      ...content,
      historiaPage: {
        ...content.historiaPage,
        heroCurrentPhoto: patchPhoto(content.historiaPage.heroCurrentPhoto, patch),
      },
    };
  }
  if (slotKey.startsWith('historia.entry.')) {
    const id = slotKey.slice('historia.entry.'.length);
    return {
      ...content,
      historiaPage: {
        ...content.historiaPage,
        entries: content.historiaPage.entries.map((entry) =>
          entry.id === id ? { ...entry, photo: patchPhoto(entry.photo, patch) } : entry
        ),
      },
    };
  }
  if (slotKey === 'vidreres.hero') {
    return {
      ...content,
      vidreresPage: { ...content.vidreresPage, heroPhoto: patchPhoto(content.vidreresPage.heroPhoto, patch) },
    };
  }
  if (slotKey === 'vidreres.connection') {
    return {
      ...content,
      vidreresPage: {
        ...content.vidreresPage,
        connectionPhoto: patchPhoto(content.vidreresPage.connectionPhoto, patch),
      },
    };
  }
  if (slotKey.startsWith('vidreres.pavello.')) {
    const idx = Number(slotKey.split('.')[2]);
    return {
      ...content,
      vidreresPage: {
        ...content.vidreresPage,
        pavelloPhotos: content.vidreresPage.pavelloPhotos.map((p, i) =>
          i === idx ? patchPhoto(p, patch) : p
        ),
      },
    };
  }
  if (slotKey.startsWith('vidreres.people.')) {
    const idx = Number(slotKey.split('.')[2]);
    return {
      ...content,
      vidreresPage: {
        ...content.vidreresPage,
        peoplePhotos: content.vidreresPage.peoplePhotos.map((p, i) =>
          i === idx ? patchPhoto(p, patch) : p
        ),
      },
    };
  }
  if (slotKey.startsWith('vidreres.activity.')) {
    const id = slotKey.slice('vidreres.activity.'.length);
    return {
      ...content,
      vidreresPage: {
        ...content.vidreresPage,
        activities: content.vidreresPage.activities.map((act) =>
          act.id === id ? { ...act, photo: patchPhoto(act.photo, patch) } : act
        ),
      },
    };
  }
  if (slotKey.startsWith('vidreres.gallery.')) {
    const id = slotKey.slice('vidreres.gallery.'.length);
    return {
      ...content,
      vidreresPage: {
        ...content.vidreresPage,
        gallery: content.vidreresPage.gallery.map((p) => (p.id === id ? patchPhoto(p, patch) : p)),
      },
    };
  }
  if (slotKey === 'vidreres.photographer') {
    return {
      ...content,
      vidreresPage: {
        ...content.vidreresPage,
        photographer: {
          ...content.vidreresPage.photographer,
          photo: patchPhoto(content.vidreresPage.photographer.photo, patch),
        },
      },
    };
  }
  if (slotKey === 'vidreres.closing') {
    return {
      ...content,
      vidreresPage: {
        ...content.vidreresPage,
        closingPhoto: patchPhoto(content.vidreresPage.closingPhoto, patch),
      },
    };
  }
  if (slotKey === 'socis.hero') {
    return {
      ...content,
      socisPage: {
        ...content.socisPage,
        heroPhoto: patchPhoto(content.socisPage.heroPhoto, patch),
      },
    };
  }
  if (slotKey.startsWith('socis.benefit.')) {
    const id = slotKey.slice('socis.benefit.'.length);
    return {
      ...content,
      socisPage: {
        ...content.socisPage,
        benefits: content.socisPage.benefits.map((b) =>
          b.id === id ? { ...b, photo: patchPhoto(b.photo, patch) } : b
        ),
      },
    };
  }
  if (slotKey.startsWith('sponsor.')) {
    const id = slotKey.slice('sponsor.'.length);
    return {
      ...content,
      clubPage: {
        ...content.clubPage,
        sponsors: content.clubPage.sponsors.map((sp) =>
          sp.id === id
            ? {
                ...sp,
                logoUrl: patch.url !== undefined ? patch.url : sp.logoUrl,
                isProvisional: patch.url ? false : sp.isProvisional,
              }
            : sp
        ),
      },
    };
  }

  return content;
}

/**
 * Clears an image slot's URL (or removes a gallery item if removeFromList is true) without breaking site structure.
 */
export function clearImageSlotInContent(
  content: SiteContent,
  slotKey: string,
  removeFromList = false
): SiteContent {
  if (removeFromList && slotKey.startsWith('club.gallery.')) {
    const id = slotKey.slice('club.gallery.'.length);
    return {
      ...content,
      clubPage: {
        ...content.clubPage,
        gallery: content.clubPage.gallery.filter((p) => p.id !== id),
      },
    };
  }
  if (removeFromList && slotKey.startsWith('vidreres.gallery.')) {
    const id = slotKey.slice('vidreres.gallery.'.length);
    return {
      ...content,
      vidreresPage: {
        ...content.vidreresPage,
        gallery: content.vidreresPage.gallery.filter((p) => p.id !== id),
      },
    };
  }
  if (removeFromList && slotKey.startsWith('palmares.milestone.') && slotKey.includes('.gallery.')) {
    const rest = slotKey.slice('palmares.milestone.'.length);
    const marker = '.gallery.';
    const idx = rest.indexOf(marker);
    const msId = rest.slice(0, idx);
    const photoId = rest.slice(idx + marker.length);
    return {
      ...content,
      palmaresPage: {
        ...content.palmaresPage,
        milestones: content.palmaresPage.milestones.map((ms) =>
          ms.id === msId ? { ...ms, gallery: ms.gallery.filter((gp) => gp.id !== photoId) } : ms
        ),
      },
    };
  }

  return updateImageSlotInContent(content, slotKey, { url: '', isProvisional: true });
}
