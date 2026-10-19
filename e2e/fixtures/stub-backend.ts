import type { Route } from '@playwright/test';

/**
 * A tiny in-memory stand-in for the Boilab backend, served to the browser via
 * Playwright's page.route. It mirrors the `{ data, meta }` success envelope and
 * the `{ error: { code, message, requestId } }` error envelope, reflects writes
 * back into its store (so react-query refetches show the change), and resets
 * per test. It is deliberately permissive — it validates shape, not business
 * rules — because the goal is to exercise the real UI, not re-test the API.
 */

const now = () => new Date().toISOString();

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

interface Language {
  id: string;
  code: string;
  name: string;
  nativeName: string | null;
  displayOrder: number;
  isActive: boolean;
  archivedAt: string | null;
  revision: number;
  createdAt: string;
  updatedAt: string;
}

interface Taxonomy {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  displayOrder: number;
  isActive: boolean;
  archivedAt: string | null;
  revision: number;
  createdAt: string;
  updatedAt: string;
}

interface Person {
  id: string;
  name: string;
  sortName: string | null;
  slug: string;
  bio: string | null;
  website: string | null;
  isActive: boolean;
  archivedAt: string | null;
  revision: number;
  createdAt: string;
  updatedAt: string;
}

interface Ref {
  id: string;
  name: string;
  slug: string;
}

interface BookDetail {
  id: string;
  slug: string;
  title: string;
  status: string;
  sourceLanguageId: string;
  readingLanguageId: string;
  publisherId: string | null;
  revision: number;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  originalTitle: string | null;
  subtitle: string | null;
  description: string;
  originalPublicationDate: string | null;
  currentVersionId: string | null;
  authors: Ref[];
  translators: Ref[];
  genres: Ref[];
  themes: Ref[];
  moods: Ref[];
}

interface Version {
  id: string;
  versionLabel: string;
  status: string;
  validationState: string;
  format: string;
  sourceUploadId: string | null;
  createdAt: string;
}

interface Upload {
  id: string;
  type: string;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  status: string;
  checksumSha256: string | null;
  createdAt: string;
  updatedAt: string;
}

export class StubBackend {
  private seq = 0;
  languages: Language[] = [];
  genres: Taxonomy[] = [];
  themes: Taxonomy[] = [];
  moods: Taxonomy[] = [];
  authors: Person[] = [];
  translators: Person[] = [];
  books: BookDetail[] = [];
  versions: Record<string, Version[]> = {};
  uploads: Record<string, Upload> = {};
  validationJobs: Record<string, Record<string, unknown>> = {};
  previewSettings: Record<string, Record<string, unknown>> = {};
  homeSections: Record<string, unknown>[] = [];
  feedback: Record<string, unknown>[] = [];
  users: Record<string, unknown>[] = [];
  auditLogs: Record<string, unknown>[] = [];

  constructor() {
    this.seed();
  }

  private id(prefix: string) {
    this.seq += 1;
    return `${prefix}-${this.seq}`;
  }

  private seed() {
    const t = now();
    this.languages = [
      {
        id: 'lang-bn',
        code: 'bn',
        name: 'Bengali',
        nativeName: 'বাংলা',
        displayOrder: 1,
        isActive: true,
        archivedAt: null,
        revision: 1,
        createdAt: t,
        updatedAt: t,
      },
      {
        id: 'lang-en',
        code: 'en',
        name: 'English',
        nativeName: 'English',
        displayOrder: 2,
        isActive: true,
        archivedAt: null,
        revision: 1,
        createdAt: t,
        updatedAt: t,
      },
    ];

    const tax = (id: string, name: string, order: number): Taxonomy => ({
      id,
      name,
      slug: slugify(name),
      description: null,
      displayOrder: order,
      isActive: true,
      archivedAt: null,
      revision: 1,
      createdAt: t,
      updatedAt: t,
    });
    this.genres = [
      tax('genre-fiction', 'Fiction', 1),
      tax('genre-history', 'History', 2),
    ];
    this.themes = [tax('theme-love', 'Love', 1), tax('theme-war', 'War', 2)];
    this.moods = [
      tax('mood-uplifting', 'Uplifting', 1),
      tax('mood-dark', 'Dark', 2),
    ];

    const person = (id: string, name: string): Person => ({
      id,
      name,
      sortName: null,
      slug: slugify(name),
      bio: null,
      website: null,
      isActive: true,
      archivedAt: null,
      revision: 1,
      createdAt: t,
      updatedAt: t,
    });
    this.authors = [
      person('author-tagore', 'Rabindranath Tagore'),
      person('author-nazrul', 'Kazi Nazrul Islam'),
    ];
    this.translators = [person('translator-radice', 'William Radice')];

    this.books = [
      {
        id: 'book-gitanjali',
        slug: 'gitanjali',
        title: 'Gitanjali',
        status: 'PUBLISHED',
        sourceLanguageId: 'lang-bn',
        readingLanguageId: 'lang-en',
        publisherId: null,
        revision: 1,
        publishedAt: t,
        createdAt: t,
        updatedAt: t,
        originalTitle: 'গীতাঞ্জলি',
        subtitle: 'Song Offerings',
        description: 'A collection of devotional poems.',
        originalPublicationDate: '1910-01-01',
        currentVersionId: null,
        authors: [
          {
            id: 'author-tagore',
            name: 'Rabindranath Tagore',
            slug: 'rabindranath-tagore',
          },
        ],
        translators: [
          {
            id: 'translator-radice',
            name: 'William Radice',
            slug: 'william-radice',
          },
        ],
        genres: [{ id: 'genre-fiction', name: 'Fiction', slug: 'fiction' }],
        themes: [{ id: 'theme-love', name: 'Love', slug: 'love' }],
        moods: [{ id: 'mood-uplifting', name: 'Uplifting', slug: 'uplifting' }],
      },
      {
        id: 'book-approved',
        slug: 'the-postmaster',
        title: 'The Postmaster',
        status: 'APPROVED',
        sourceLanguageId: 'lang-bn',
        readingLanguageId: 'lang-en',
        publisherId: null,
        revision: 1,
        publishedAt: null,
        createdAt: t,
        updatedAt: t,
        originalTitle: null,
        subtitle: null,
        description: 'A short story awaiting publication.',
        originalPublicationDate: null,
        currentVersionId: 'version-approved',
        // No authors — exercises the summary guard (real API omits the field).
        authors: [],
        translators: [],
        genres: [],
        themes: [],
        moods: [],
      },
    ];

    this.versions = {
      'book-gitanjali': [
        {
          id: 'version-1',
          versionLabel: 'v1.0',
          status: 'DRAFT',
          validationState: 'NONE',
          format: 'EPUB',
          sourceUploadId: 'upload-seed',
          createdAt: t,
        },
      ],
      'book-approved': [
        {
          id: 'version-approved',
          versionLabel: 'v1.0',
          status: 'ACTIVE',
          validationState: 'PASSED',
          format: 'EPUB',
          sourceUploadId: null,
          createdAt: t,
        },
      ],
    };

    this.homeSections = [
      {
        id: 'section-featured',
        key: 'featured',
        title: 'Featured',
        type: 'FEATURED',
        collectionId: null,
        locale: 'en',
        status: 'ACTIVE',
        visibility: 'PUBLIC',
        displayOrder: 1,
        revision: 1,
        createdAt: t,
        updatedAt: t,
        config: {},
        activatedAt: t,
        deactivatedAt: null,
        books: [{ bookId: 'book-gitanjali', displayOrder: 1 }],
      },
    ];

    this.feedback = [
      {
        id: 'feedback-1',
        status: 'SUBMITTED',
        bookId: 'book-gitanjali',
        bookVersionId: 'version-1',
        categoryId: 'TYPO',
        userId: 'user-1',
        selectedText: 'teh',
        comment: 'Typo on page 3.',
        submittedAt: t,
        revision: 1,
        locator: {},
        suggestedCorrection: 'the',
        resolutionNote: null,
        fixedInVersionId: null,
        resolvedAt: null,
        updatedAt: t,
        history: [],
      },
    ];

    this.users = [
      {
        id: 'user-1',
        email: 'reader@example.com',
        displayName: 'Reader One',
        status: 'ACTIVE',
        emailVerified: true,
        lastSeenAt: t,
        createdAt: t,
        statusReason: null,
        suspendedUntil: null,
        adminNote: null,
        onboardingCompletedAt: t,
        preferencesConfiguredAt: t,
        isStaff: false,
        revision: 1,
        updatedAt: t,
        identities: [],
      },
    ];

    this.auditLogs = [
      {
        id: 'audit-1',
        actorType: 'STAFF',
        actorUserId: null,
        actorStaffProfileId: 'staff-1',
        action: 'book.publish',
        resourceType: 'book',
        resourceId: 'book-gitanjali',
        outcome: 'SUCCESS',
        requestId: 'req-1',
        createdAt: t,
        beforeData: { status: 'APPROVED' },
        afterData: { status: 'PUBLISHED' },
        metadata: { ip: '127.0.0.1' },
      },
    ];
  }

  private auditSummary(a: Record<string, unknown>) {
    const { beforeData, afterData, metadata, ...summary } = a;
    void beforeData;
    void afterData;
    void metadata;
    return summary;
  }

  private userSummary(u: Record<string, unknown>) {
    return {
      id: u.id,
      email: u.email,
      displayName: u.displayName,
      status: u.status,
      emailVerified: u.emailVerified,
      lastSeenAt: u.lastSeenAt,
      createdAt: u.createdAt,
    };
  }

  private feedbackSummary(f: Record<string, unknown>) {
    const {
      locator,
      suggestedCorrection,
      resolutionNote,
      fixedInVersionId,
      resolvedAt,
      updatedAt,
      history,
      ...summary
    } = f;
    void locator;
    void suggestedCorrection;
    void resolutionNote;
    void fixedInVersionId;
    void resolvedAt;
    void updatedAt;
    void history;
    return summary;
  }

  private sectionSummary(s: Record<string, unknown>) {
    const { config, books, activatedAt, deactivatedAt, ...summary } = s;
    void config;
    void books;
    void activatedAt;
    void deactivatedAt;
    return summary;
  }

  // --- helpers ---------------------------------------------------------------

  // Single payloads are enveloped as { data, meta } (dashboard, detail,
  // create/update, bare arrays).
  private ok(route: Route, data: unknown, status = 200) {
    return route.fulfill({
      status,
      contentType: 'application/json',
      body: JSON.stringify({ data, meta: {} }),
    });
  }

  // List/collection responses are the DTO itself ({ data: [...], page } or
  // { data: [...] }) with no envelope — matching the real backend.
  private okBody(route: Route, body: unknown, status = 200) {
    return route.fulfill({
      status,
      contentType: 'application/json',
      body: JSON.stringify(body),
    });
  }

  private err(route: Route, status: number, code: string, message: string) {
    return route.fulfill({
      status,
      contentType: 'application/json',
      body: JSON.stringify({ error: { code, message, requestId: 'test' } }),
    });
  }

  private refs(
    ids: string[],
    pool: { id: string; name: string; slug: string }[],
  ): Ref[] {
    return ids
      .map((id) => pool.find((p) => p.id === id))
      .filter((p): p is Person | Taxonomy => !!p)
      .map((p) => ({ id: p.id, name: p.name, slug: p.slug }));
  }

  private taxGroup(kind: string): Taxonomy[] | null {
    if (kind === 'genres') return this.genres;
    if (kind === 'themes') return this.themes;
    if (kind === 'moods') return this.moods;
    return null;
  }

  private personGroup(kind: string): Person[] | null {
    if (kind === 'authors') return this.authors;
    if (kind === 'translators') return this.translators;
    return null;
  }

  // --- router ----------------------------------------------------------------

  async handle(route: Route) {
    const req = route.request();
    const method = req.method();
    const url = new URL(req.url());
    const path = url.pathname.replace(/^\/api\/v1\//, '');
    const seg = path.split('/');
    const q = (url.searchParams.get('q') ?? '').toLowerCase();
    const isActiveParam = url.searchParams.get('isActive');
    let body: Record<string, unknown> = {};
    if (method === 'POST' || method === 'PATCH') {
      try {
        body = (req.postDataJSON() as Record<string, unknown>) ?? {};
      } catch {
        body = {};
      }
    }

    // admin/dashboard
    if (method === 'GET' && path === 'admin/dashboard') {
      return this.ok(route, {
        generatedAt: now(),
        books: { total: this.books.length, byStatus: { PUBLISHED: 1 } },
        feedback: {
          total: 3,
          openQueue: 1,
          byStatus: { RESOLVED: 1, REJECTED: 1 },
        },
        users: { total: 10, active: 9, suspended: 1, newLast7Days: 2 },
        jobs: { total: 4, active: 1, failed: 0, byStatus: { DONE: 3 } },
      });
    }

    if (seg[0] !== 'admin') return this.err(route, 404, 'NOT_FOUND', 'No stub');
    const resource = seg[1];

    // --- audit logs ----------------------------------------------------------
    if (resource === 'audit-logs') {
      const actorType = url.searchParams.get('actorType');
      const action = (url.searchParams.get('action') ?? '').toLowerCase();
      const resourceType = url.searchParams.get('resourceType');
      if (method === 'GET' && seg.length === 2) {
        const rows = this.auditLogs
          .filter((a) => !actorType || a.actorType === actorType)
          .filter(
            (a) => !action || String(a.action).toLowerCase().includes(action),
          )
          .filter((a) => !resourceType || a.resourceType === resourceType)
          .map((a) => this.auditSummary(a));
        return this.okBody(route, { data: rows, page: { total: rows.length } });
      }
      if (method === 'GET' && seg.length === 3) {
        const a = this.auditLogs.find((x) => x.id === seg[2]);
        if (!a) return this.err(route, 404, 'NOT_FOUND', 'Entry not found');
        return this.ok(route, a);
      }
    }

    // --- users ---------------------------------------------------------------
    if (resource === 'users') {
      const status = url.searchParams.get('status');
      if (method === 'GET' && seg.length === 2) {
        const rows = this.users
          .filter((u) => !status || u.status === status)
          .filter(
            (u) =>
              !q ||
              String(u.email ?? '')
                .toLowerCase()
                .includes(q) ||
              String(u.displayName ?? '')
                .toLowerCase()
                .includes(q),
          )
          .map((u) => this.userSummary(u));
        return this.okBody(route, { data: rows, page: { total: rows.length } });
      }
      if (seg.length === 3 && method === 'GET') {
        const u = this.users.find((x) => x.id === seg[2]);
        if (!u) return this.err(route, 404, 'NOT_FOUND', 'User not found');
        return this.ok(route, u);
      }
      if (method === 'POST' && seg.length === 4) {
        const u = this.users.find((x) => x.id === seg[2]);
        if (!u) return this.err(route, 404, 'NOT_FOUND', 'User not found');
        if (seg[3] === 'suspend') {
          u.status = 'SUSPENDED';
          u.statusReason = (body.reason as string) ?? null;
          u.suspendedUntil = (body.suspendedUntil as string) ?? null;
        } else if (seg[3] === 'unsuspend') {
          u.status = 'ACTIVE';
          u.statusReason = null;
          u.suspendedUntil = null;
        }
        u.revision = Number(u.revision) + 1;
        u.updatedAt = now();
        return this.ok(route, u);
      }
    }

    // --- feedback categories -------------------------------------------------
    if (resource === 'feedback-categories' && method === 'GET') {
      return this.okBody(route, {
        data: [
          {
            code: 'TYPO',
            label: 'Typo',
            description: null,
            displayOrder: 1,
          },
          {
            code: 'FORMATTING',
            label: 'Formatting',
            description: null,
            displayOrder: 2,
          },
        ],
      });
    }

    // --- feedback ------------------------------------------------------------
    if (resource === 'feedback') {
      const status = url.searchParams.get('status');
      if (method === 'GET' && seg.length === 2) {
        const rows = this.feedback
          .filter((f) => !status || f.status === status)
          .map((f) => this.feedbackSummary(f));
        return this.okBody(route, { data: rows, page: { total: rows.length } });
      }
      if (seg.length === 3 && method === 'GET') {
        const f = this.feedback.find((x) => x.id === seg[2]);
        if (!f) return this.err(route, 404, 'NOT_FOUND', 'Not found');
        return this.ok(route, f);
      }
      if (method === 'POST' && seg.length === 4) {
        const f = this.feedback.find((x) => x.id === seg[2]);
        if (!f) return this.err(route, 404, 'NOT_FOUND', 'Not found');
        if (seg[3] === 'accept') f.status = 'ACCEPTED';
        else if (seg[3] === 'reject') {
          f.status = 'REJECTED';
          f.resolutionNote = (body.reason as string) ?? null;
        } else if (seg[3] === 'resolve') {
          f.status = 'RESOLVED';
          f.resolutionNote = (body.resolutionNote as string) ?? null;
          f.resolvedAt = now();
        }
        f.revision = Number(f.revision) + 1;
        f.updatedAt = now();
        return this.ok(route, f);
      }
    }

    // --- home sections -------------------------------------------------------
    if (resource === 'home-sections') {
      if (method === 'GET' && seg.length === 2) {
        const rows = this.homeSections.map((s) => this.sectionSummary(s));
        return this.okBody(route, { data: rows, page: { total: rows.length } });
      }
      if (method === 'POST' && seg.length === 2) {
        const section: Record<string, unknown> = {
          id: this.id('section'),
          key: String(body.key ?? ''),
          title: String(body.title ?? ''),
          type: String(body.type ?? 'CUSTOM'),
          collectionId: (body.collectionId as string) ?? null,
          locale: String(body.locale ?? 'en'),
          status: String(body.status ?? 'ACTIVE'),
          visibility: String(body.visibility ?? 'PUBLIC'),
          displayOrder: Number(body.displayOrder ?? 0),
          revision: 1,
          createdAt: now(),
          updatedAt: now(),
          config: body.config ?? {},
          activatedAt: null,
          deactivatedAt: null,
          books: [],
        };
        this.homeSections.push(section);
        return this.ok(route, section, 201);
      }
      if (seg.length === 3) {
        const section = this.homeSections.find((s) => s.id === seg[2]);
        if (!section)
          return this.err(route, 404, 'NOT_FOUND', 'Section not found');
        if (method === 'GET') return this.ok(route, section);
        if (method === 'PATCH') {
          Object.assign(section, body, {
            revision: Number(section.revision) + 1,
            updatedAt: now(),
          });
          return this.ok(route, section);
        }
      }
      if (method === 'PUT' && seg.length === 4 && seg[3] === 'books') {
        const section = this.homeSections.find((s) => s.id === seg[2]);
        if (!section)
          return this.err(route, 404, 'NOT_FOUND', 'Section not found');
        const bookIds = (body.bookIds as string[]) ?? [];
        section.books = bookIds.map((bookId, i) => ({
          bookId,
          displayOrder: i + 1,
        }));
        section.revision = Number(section.revision) + 1;
        return this.ok(route, section);
      }
    }

    // --- uploads -------------------------------------------------------------
    if (resource === 'uploads') {
      if (method === 'POST' && seg.length === 2) {
        const id = this.id('upload');
        this.uploads[id] = {
          id,
          type: String(body.type ?? 'EPUB'),
          fileName: String(body.fileName ?? ''),
          contentType: String(body.contentType ?? ''),
          sizeBytes: Number(body.sizeBytes ?? 0),
          status: 'PENDING',
          checksumSha256: (body.checksumSha256 as string) ?? null,
          createdAt: now(),
          updatedAt: now(),
        };
        return this.ok(
          route,
          {
            uploadId: id,
            url: `https://storage.test/upload/${id}`,
            expiresAt: now(),
          },
          201,
        );
      }
      if (method === 'GET' && seg.length === 3) {
        const u = this.uploads[seg[2]];
        if (!u) return this.err(route, 404, 'NOT_FOUND', 'Upload not found');
        return this.ok(route, u);
      }
      if (method === 'POST' && seg.length === 4 && seg[3] === 'complete') {
        const u = this.uploads[seg[2]];
        if (u) u.status = 'READY';
        return this.ok(route, { ok: true });
      }
      if (method === 'POST' && seg.length === 4 && seg[3] === 'abort') {
        const u = this.uploads[seg[2]];
        if (u) u.status = 'ABORTED';
        return this.ok(route, { ok: true });
      }
    }

    // --- languages -----------------------------------------------------------
    if (resource === 'languages') {
      if (method === 'GET' && seg.length === 2) {
        const rows = this.languages.filter(
          (l) =>
            !q ||
            l.code.toLowerCase().includes(q) ||
            l.name.toLowerCase().includes(q),
        );
        return this.okBody(route, { data: rows, page: { total: rows.length } });
      }
      if (method === 'POST' && seg.length === 2) {
        const lang: Language = {
          id: this.id('lang'),
          code: String(body.code ?? ''),
          name: String(body.name ?? ''),
          nativeName: (body.nativeName as string) ?? null,
          displayOrder: Number(body.displayOrder ?? 0),
          isActive: true,
          archivedAt: null,
          revision: 1,
          createdAt: now(),
          updatedAt: now(),
        };
        this.languages.push(lang);
        return this.ok(route, lang, 201);
      }
      if (method === 'PATCH' && seg.length === 3) {
        const l = this.languages.find((x) => x.id === seg[2]);
        if (!l) return this.err(route, 404, 'NOT_FOUND', 'Language not found');
        Object.assign(l, body, { revision: l.revision + 1, updatedAt: now() });
        return this.ok(route, l);
      }
    }

    // --- taxonomy ------------------------------------------------------------
    const taxGroup = this.taxGroup(resource);
    if (taxGroup) {
      if (method === 'GET' && seg.length === 2) {
        const rows = taxGroup.filter(
          (x) =>
            (isActiveParam == null ||
              x.isActive === (isActiveParam === 'true')) &&
            (!q || x.name.toLowerCase().includes(q)),
        );
        return this.okBody(route, { data: rows, page: { total: rows.length } });
      }
      if (method === 'POST' && seg.length === 2) {
        const item: Taxonomy = {
          id: this.id(resource),
          name: String(body.name ?? ''),
          slug: slugify(String(body.name ?? '')),
          description: (body.description as string) ?? null,
          displayOrder: Number(body.displayOrder ?? 0),
          isActive: true,
          archivedAt: null,
          revision: 1,
          createdAt: now(),
          updatedAt: now(),
        };
        taxGroup.push(item);
        return this.ok(route, item, 201);
      }
      if (method === 'PATCH' && seg.length === 3) {
        const item = taxGroup.find((x) => x.id === seg[2]);
        if (!item) return this.err(route, 404, 'NOT_FOUND', 'Not found');
        Object.assign(item, body, {
          revision: item.revision + 1,
          updatedAt: now(),
        });
        return this.ok(route, item);
      }
      if (method === 'POST' && seg.length === 4) {
        const item = taxGroup.find((x) => x.id === seg[2]);
        if (!item) return this.err(route, 404, 'NOT_FOUND', 'Not found');
        item.isActive = seg[3] === 'restore';
        item.archivedAt = item.isActive ? null : now();
        item.revision += 1;
        return this.ok(route, item);
      }
    }

    // --- people --------------------------------------------------------------
    const personGroup = this.personGroup(resource);
    if (personGroup) {
      if (method === 'GET' && seg.length === 2) {
        const rows = personGroup.filter(
          (x) =>
            (isActiveParam == null ||
              x.isActive === (isActiveParam === 'true')) &&
            (!q || x.name.toLowerCase().includes(q)),
        );
        return this.okBody(route, { data: rows, page: { total: rows.length } });
      }
      if (method === 'POST' && seg.length === 2) {
        const item: Person = {
          id: this.id(resource),
          name: String(body.name ?? ''),
          sortName: (body.sortName as string) ?? null,
          slug: slugify(String(body.name ?? '')),
          bio: (body.bio as string) ?? null,
          website: (body.website as string) ?? null,
          isActive: true,
          archivedAt: null,
          revision: 1,
          createdAt: now(),
          updatedAt: now(),
        };
        personGroup.push(item);
        return this.ok(route, item, 201);
      }
      if (method === 'PATCH' && seg.length === 3) {
        const item = personGroup.find((x) => x.id === seg[2]);
        if (!item) return this.err(route, 404, 'NOT_FOUND', 'Not found');
        Object.assign(item, body, {
          revision: item.revision + 1,
          updatedAt: now(),
        });
        return this.ok(route, item);
      }
      if (method === 'POST' && seg.length === 4) {
        const item = personGroup.find((x) => x.id === seg[2]);
        if (!item) return this.err(route, 404, 'NOT_FOUND', 'Not found');
        item.isActive = seg[3] === 'restore';
        item.archivedAt = item.isActive ? null : now();
        item.revision += 1;
        return this.ok(route, item);
      }
    }

    // --- book versions -------------------------------------------------------
    if (resource === 'books' && seg[2] && seg[3] === 'versions') {
      const bookId = seg[2];
      const list = (this.versions[bookId] ??= []);
      if (method === 'GET' && seg.length === 4) {
        return this.ok(route, list);
      }
      if (method === 'POST' && seg.length === 4) {
        const version: Version = {
          id: this.id('version'),
          versionLabel: String(body.versionLabel ?? ''),
          status: 'DRAFT',
          validationState: 'NONE',
          format: 'EPUB',
          sourceUploadId: (body.sourceUploadId as string) ?? null,
          createdAt: now(),
        };
        list.push(version);
        return this.ok(
          route,
          {
            id: version.id,
            versionLabel: version.versionLabel,
            status: version.status,
            validationState: version.validationState,
          },
          201,
        );
      }
      if (method === 'GET' && seg.length === 5) {
        const v = list.find((x) => x.id === seg[4]);
        if (!v) return this.err(route, 404, 'NOT_FOUND', 'Version not found');
        return this.ok(route, { ...v, changelog: null, validationResults: [] });
      }
    }

    // --- validation runs -----------------------------------------------------
    if (resource === 'books' && seg[2] && seg[3] === 'validation-runs') {
      const bookId = seg[2];
      if (method === 'POST' && seg.length === 4) {
        const jobId = this.id('job');
        // Deterministic: the job completes immediately with a passing result,
        // and the version flips to PASSED.
        this.validationJobs[jobId] = {
          jobId,
          jobType: 'EPUB_VALIDATION',
          status: 'SUCCEEDED',
          resourceId: (body.versionId as string) ?? null,
          results: [
            {
              validator: 'EPUBCheck',
              status: 'PASSED',
              severity: null,
              message: null,
              createdAt: now(),
            },
          ],
          createdAt: now(),
          completedAt: now(),
        };
        const version = (this.versions[bookId] ?? []).find(
          (v) => v.id === body.versionId,
        );
        if (version) version.validationState = 'PASSED';
        return this.ok(route, { jobId, status: 'SUCCEEDED' }, 202);
      }
      if (method === 'GET' && seg.length === 5) {
        const job = this.validationJobs[seg[4]];
        if (!job) return this.err(route, 404, 'NOT_FOUND', 'Job not found');
        return this.ok(route, job);
      }
    }

    // --- preview settings ----------------------------------------------------
    if (resource === 'books' && seg[2] && seg[3] === 'preview-settings') {
      const bookId = seg[2];
      const current = (this.previewSettings[bookId] ??= {
        configured: false,
        enabled: false,
        mode: 'PERCENTAGE',
        percentage: 10,
        rangeStartLocator: null,
        rangeEndLocator: null,
        sampleFileId: null,
        bookVersionId: null,
        needsRevalidation: false,
        lastValidatedAt: null,
        revision: 1,
      });
      if (method === 'GET' && seg.length === 4) {
        return this.ok(route, current);
      }
      if (method === 'PUT' && seg.length === 4) {
        const next = {
          ...current,
          ...body,
          configured: true,
          revision: Number(current.revision) + 1,
        };
        this.previewSettings[bookId] = next;
        return this.ok(route, next);
      }
    }

    // --- preview link --------------------------------------------------------
    if (
      resource === 'books' &&
      seg[2] &&
      seg[3] === 'preview' &&
      method === 'GET'
    ) {
      return this.ok(route, {
        bookFileId: 'file-preview',
        url: `https://storage.test/preview/${seg[2]}`,
        expiresAt: now(),
        delivery: 'CLOUDFRONT',
      });
    }

    // --- books ---------------------------------------------------------------
    if (resource === 'books') {
      if (method === 'GET' && seg.length === 2) {
        const status = url.searchParams.get('status');
        const rows = this.books.filter(
          (b) =>
            (!status || b.status === status) &&
            (!q ||
              b.title.toLowerCase().includes(q) ||
              b.authors.some((a) => a.name.toLowerCase().includes(q))),
        );
        const summaries = rows.map((b) => ({
          id: b.id,
          slug: b.slug,
          title: b.title,
          subtitle: b.subtitle,
          // The real API omits authors on summaries that have none.
          authors: b.authors.length ? b.authors : undefined,
          status: b.status,
          coverUrl: null,
          readingLanguageId: b.readingLanguageId,
          publishedAt: b.publishedAt,
        }));
        return this.okBody(route, {
          data: summaries,
          page: {
            number: 1,
            limit: 20,
            total: summaries.length,
            hasNext: false,
          },
        });
      }
      if (method === 'GET' && seg.length === 3) {
        const b = this.books.find((x) => x.id === seg[2]);
        if (!b) return this.err(route, 404, 'NOT_FOUND', 'Book not found');
        return this.ok(route, b);
      }
      if (method === 'POST' && seg.length === 2) {
        const book = this.buildBook(body);
        this.books.push(book);
        return this.ok(
          route,
          {
            id: book.id,
            slug: book.slug,
            status: book.status,
            revision: book.revision,
          },
          201,
        );
      }
      if (method === 'PATCH' && seg.length === 3) {
        const b = this.books.find((x) => x.id === seg[2]);
        if (!b) return this.err(route, 404, 'NOT_FOUND', 'Book not found');
        this.applyBook(b, body);
        b.revision += 1;
        b.updatedAt = now();
        return this.ok(route, b);
      }
      if (method === 'POST' && seg.length === 4 && seg[3] === 'assets') {
        return this.ok(
          route,
          {
            assetId: this.id('asset'),
            role: String(body.role ?? 'COVER'),
            isPrimary: true,
          },
          201,
        );
      }
      if (
        method === 'POST' &&
        seg.length === 4 &&
        ['publish', 'unpublish', 'archive'].includes(seg[3])
      ) {
        const b = this.books.find((x) => x.id === seg[2]);
        if (!b) return this.err(route, 404, 'NOT_FOUND', 'Book not found');
        if (seg[3] === 'publish') {
          b.status = 'PUBLISHED';
          b.publishedAt = now();
          if (body.versionId) b.currentVersionId = String(body.versionId);
        } else if (seg[3] === 'unpublish') {
          b.status = 'UNPUBLISHED';
        } else {
          b.status = 'ARCHIVED';
        }
        b.revision += 1;
        b.updatedAt = now();
        return this.ok(route, {
          bookId: b.id,
          status: b.status,
          currentVersionId: b.currentVersionId,
          revision: b.revision,
        });
      }
    }

    return this.err(route, 404, 'NOT_FOUND', `No stub for ${method} ${path}`);
  }

  private buildBook(body: Record<string, unknown>): BookDetail {
    const id = this.id('book');
    const title = String(body.title ?? 'Untitled');
    const book: BookDetail = {
      id,
      slug: slugify(title),
      title,
      status: 'DRAFT',
      sourceLanguageId: String(body.sourceLanguageId ?? ''),
      readingLanguageId: String(body.readingLanguageId ?? ''),
      publisherId: (body.publisherId as string) ?? null,
      revision: 1,
      publishedAt: null,
      createdAt: now(),
      updatedAt: now(),
      originalTitle: (body.originalTitle as string) ?? null,
      subtitle: (body.subtitle as string) ?? null,
      description: String(body.description ?? ''),
      originalPublicationDate: (body.originalPublicationDate as string) ?? null,
      currentVersionId: null,
      authors: this.refs((body.authorIds as string[]) ?? [], this.authors),
      translators: this.refs(
        (body.translatorIds as string[]) ?? [],
        this.translators,
      ),
      genres: this.refs((body.genreIds as string[]) ?? [], this.genres),
      themes: this.refs((body.themeIds as string[]) ?? [], this.themes),
      moods: this.refs((body.moodIds as string[]) ?? [], this.moods),
    };
    return book;
  }

  private applyBook(b: BookDetail, body: Record<string, unknown>) {
    if (body.title != null) b.title = String(body.title);
    if (body.subtitle !== undefined)
      b.subtitle = (body.subtitle as string) ?? null;
    if (body.originalTitle !== undefined)
      b.originalTitle = (body.originalTitle as string) ?? null;
    if (body.description != null) b.description = String(body.description);
    if (body.sourceLanguageId != null)
      b.sourceLanguageId = String(body.sourceLanguageId);
    if (body.readingLanguageId != null)
      b.readingLanguageId = String(body.readingLanguageId);
    if (body.originalPublicationDate !== undefined)
      b.originalPublicationDate =
        (body.originalPublicationDate as string) ?? null;
    if (body.authorIds)
      b.authors = this.refs(body.authorIds as string[], this.authors);
    if (body.translatorIds)
      b.translators = this.refs(
        body.translatorIds as string[],
        this.translators,
      );
    if (body.genreIds)
      b.genres = this.refs(body.genreIds as string[], this.genres);
    if (body.themeIds)
      b.themes = this.refs(body.themeIds as string[], this.themes);
    if (body.moodIds) b.moods = this.refs(body.moodIds as string[], this.moods);
  }
}
