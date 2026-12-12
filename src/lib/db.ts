import mysql, { type Pool, type ResultSetHeader, type RowDataPacket } from 'mysql2/promise';
import { ABOUT_DATA } from '@/data/about';
import { BLOG_POSTS, type BlogFaq, type BlogPost } from '@/data/blog';
import { HOME_DATA } from '@/data/home';
import { PRIVACY_POLICY, TERMS_CONDITIONS } from '@/data/legal';
import { SERVICES } from '@/data/services';
import { BUSINESS_INFO, SITE_URL } from '@/data/site';

declare global {
  var __gloreMysqlPool: Pool | undefined;
  var __gloreMysqlPoolKey: string | undefined;
  var __gloreSchemaReady: Promise<void> | undefined;
}

function isLocalMysqlHost(host?: string | null): boolean {
  if (!host) return false;
  const h = host.trim().toLowerCase();
  return h === '127.0.0.1' || h === 'localhost' || h === '::1';
}

export function isDbConfigured(): boolean {
  return Boolean(
    process.env.DATABASE_URL ||
      process.env.MYSQL_URL ||
      (process.env.MYSQL_HOST && process.env.MYSQL_USER && process.env.MYSQL_DATABASE)
  );
}

function buildMysqlBaseOptions(includeDatabase: boolean): mysql.ConnectionOptions {
  const useSsl = process.env.MYSQL_SSL === 'true';
  const uri = process.env.DATABASE_URL || process.env.MYSQL_URL;
  let parsedHost = process.env.MYSQL_HOST || '';
  if (uri) {
    try {
      parsedHost = new URL(uri).hostname;
    } catch {
      parsedHost = '';
    }
  }
  const allowPublicKeyRetrieval =
    !useSsl &&
    (isLocalMysqlHost(parsedHost) || process.env.MYSQL_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true');

  if (uri && includeDatabase) {
    return {
      uri,
      ...(useSsl ? { ssl: {} } : {}),
      ...(allowPublicKeyRetrieval ? { allowPublicKeyRetrieval: true } : {}),
    };
  }

  return {
    host: process.env.MYSQL_HOST,
    port: Number(process.env.MYSQL_PORT || '3306'),
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD || '',
    ...(includeDatabase ? { database: process.env.MYSQL_DATABASE } : {}),
    ...(useSsl ? { ssl: {} } : {}),
    ...(allowPublicKeyRetrieval ? { allowPublicKeyRetrieval: true } : {}),
  };
}

export function getPool(): Pool {
  if (!isDbConfigured()) {
    throw new Error(
      'MySQL is not configured. Please set DATABASE_URL or MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, and MYSQL_DATABASE in .env.local.'
    );
  }

  const base = buildMysqlBaseOptions(true);
  const poolKey = JSON.stringify([
    base.uri || `${base.host}:${base.port}:${base.user}:${base.database}`,
    Boolean(base.ssl),
    Boolean(base.allowPublicKeyRetrieval),
  ]);

  if (!globalThis.__gloreMysqlPool || globalThis.__gloreMysqlPoolKey !== poolKey) {
    if (globalThis.__gloreMysqlPool) {
      globalThis.__gloreMysqlPool.end().catch(() => {});
    }
    globalThis.__gloreMysqlPoolKey = poolKey;
    globalThis.__gloreMysqlPool = mysql.createPool({
      ...base,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
  }

  return globalThis.__gloreMysqlPool;
}

const DEFAULT_PAGE_SEO_SEED = [
  {
    pagePath: '/',
    pageLabel: 'Home',
    seoTitle: HOME_DATA.seo.title,
    seoDescription: HOME_DATA.seo.description,
    ogImage: BUSINESS_INFO.defaultOgImage,
  },
  {
    pagePath: '/about-us',
    pageLabel: 'About Us',
    seoTitle: ABOUT_DATA.seo.title,
    seoDescription: ABOUT_DATA.seo.description,
    ogImage: BUSINESS_INFO.defaultOgImage,
  },
  {
    pagePath: '/skin-treatments',
    pageLabel: 'Skin Treatments',
    seoTitle: 'Facials & Skin Treatments in Chestermere - Glore Aesthetic',
    seoDescription:
      'Book results-focused facials and skin treatments in Chestermere, including oxygen facial, dermaplaning, hydrating glow facial and back facial.',
    ogImage: BUSINESS_INFO.defaultOgImage,
  },
  {
    pagePath: '/brow-services',
    pageLabel: 'Brow Services',
    seoTitle: 'Brow Mapping, Lamination & Tinting in Chestermere - Glore Aesthetic',
    seoDescription:
      'Book professional brow mapping and shaping, brow lamination, brow tinting, and the complete Brow Trio package in Chestermere at Glore Aesthetic.',
    ogImage: BUSINESS_INFO.defaultOgImage,
  },
  {
    pagePath: '/waxing-services',
    pageLabel: 'Waxing Services',
    seoTitle: 'Professional Waxing Services in Chestermere - Glore Aesthetic',
    seoDescription:
      'Gentle, hygienic waxing services in Chestermere including full face wax, Brazilian wax, full legs, and underarm hair removal at Glore Aesthetic.',
    ogImage: BUSINESS_INFO.defaultOgImage,
  },
  {
    pagePath: '/gallery',
    pageLabel: 'Gallery',
    seoTitle: 'Beauty Gallery | Glore Aesthetic',
    seoDescription:
      'View Glore Aesthetic’s beauty gallery in Chestermere and see our skin care, brow and waxing service experience before booking your visit.',
    ogImage: BUSINESS_INFO.defaultOgImage,
  },
  {
    pagePath: '/blog',
    pageLabel: 'Blog Index',
    seoTitle: 'Beauty & Skin Care Tips Chestermere | Glore Blog',
    seoDescription:
      'Read skincare tips, facial guides and beauty advice from Glore Aesthetic in Chestermere to keep your skin healthy, glowing and refreshed.',
    ogImage: BUSINESS_INFO.defaultOgImage,
  },
  {
    pagePath: '/contact-us',
    pageLabel: 'Contact Us',
    seoTitle: 'Contact Glore Aesthetic | Beauty Salon Chestermere',
    seoDescription:
      'Contact Glore Aesthetic in Chestermere to book facials, waxing, brow services and skin treatments. Call, email or visit us today.',
    ogImage: BUSINESS_INFO.defaultOgImage,
  },
  {
    pagePath: '/book-appointment',
    pageLabel: 'Book Appointment',
    seoTitle: 'Book Appointment — Glore Aesthetic',
    seoDescription:
      'Book your skincare or beauty appointment at Glore Aesthetic, Chestermere AB. Easy online booking with OTP verification.',
    ogImage: BUSINESS_INFO.defaultOgImage,
  },
  {
    pagePath: '/privacy-policy',
    pageLabel: 'Privacy Policy',
    seoTitle: PRIVACY_POLICY.seo.title,
    seoDescription: PRIVACY_POLICY.seo.description,
    ogImage: BUSINESS_INFO.defaultOgImage,
  },
  {
    pagePath: '/terms-conditions',
    pageLabel: 'Terms & Conditions',
    seoTitle: TERMS_CONDITIONS.seo.title,
    seoDescription: TERMS_CONDITIONS.seo.description,
    ogImage: BUSINESS_INFO.defaultOgImage,
  },
  ...SERVICES.map((svc) => ({
    pagePath: `/service/${svc.slug}`,
    pageLabel: `Service: ${svc.name}`,
    seoTitle: svc.seo.title,
    seoDescription: svc.seo.description,
    ogImage: svc.seo.ogImage || `${SITE_URL}${svc.image}`,
  })),
];

export async function ensureDatabaseReady(): Promise<void> {
  if (globalThis.__gloreSchemaReady) {
    return globalThis.__gloreSchemaReady;
  }

  globalThis.__gloreSchemaReady = (async () => {
    const dbName = process.env.MYSQL_DATABASE;
    if (
      !process.env.DATABASE_URL &&
      !process.env.MYSQL_URL &&
      process.env.MYSQL_HOST &&
      dbName &&
      /^[a-zA-Z0-9_]+$/.test(dbName)
    ) {
      let bootstrapConn: mysql.Connection | null = null;
      try {
        bootstrapConn = await mysql.createConnection(buildMysqlBaseOptions(false));
        await bootstrapConn.query(
          `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
        );
      } catch {
        // Ignore if user lacks CREATE DATABASE privilege and DB already exists
      } finally {
        if (bootstrapConn) {
          await bootstrapConn.end().catch(() => {});
        }
      }
    }

    const pool = getPool();

    await pool.query(`
      CREATE TABLE IF NOT EXISTS services (
        id INT UNSIGNED NOT NULL PRIMARY KEY,
        slug VARCHAR(120) NOT NULL UNIQUE,
        category VARCHAR(80) NOT NULL,
        name VARCHAR(150) NOT NULL,
        price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
        duration_minutes INT UNSIGNED NOT NULL DEFAULT 60,
        description TEXT NOT NULL,
        image VARCHAR(255) NOT NULL,
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        reference_code VARCHAR(32) NOT NULL UNIQUE,
        customer_name VARCHAR(150) NOT NULL,
        customer_email VARCHAR(190) NOT NULL,
        customer_phone VARCHAR(40) NULL,
        appointment_date DATE NOT NULL,
        appointment_time VARCHAR(20) NOT NULL,
        total_price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
        total_duration INT UNSIGNED NOT NULL DEFAULT 60,
        notes TEXT NULL,
        status ENUM('pending', 'confirmed', 'cancelled') NOT NULL DEFAULT 'pending',
        source ENUM('modal', 'page') NOT NULL DEFAULT 'modal',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_bookings_date_status (appointment_date, status),
        INDEX idx_bookings_email (customer_email)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS booking_services (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        booking_id BIGINT UNSIGNED NOT NULL,
        service_id INT UNSIGNED NULL,
        service_name VARCHAR(150) NOT NULL,
        price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
        duration_minutes INT UNSIGNED NOT NULL DEFAULT 60,
        CONSTRAINT fk_booking_services_booking
          FOREIGN KEY (booking_id) REFERENCES bookings(id)
          ON DELETE CASCADE,
        CONSTRAINT fk_booking_services_service
          FOREIGN KEY (service_id) REFERENCES services(id)
          ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS contact_messages (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        email VARCHAR(190) NOT NULL,
        phone VARCHAR(40) NULL,
        message TEXT NOT NULL,
        source VARCHAR(50) NOT NULL DEFAULT 'contact-page',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_contact_created (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS blog_posts (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        slug VARCHAR(220) NOT NULL UNIQUE,
        title VARCHAR(255) NOT NULL,
        category VARCHAR(100) NOT NULL DEFAULT 'Skin Tips',
        excerpt TEXT NOT NULL,
        content_html LONGTEXT NOT NULL,
        featured_image VARCHAR(500) NOT NULL DEFAULT '',
        author VARCHAR(120) NOT NULL DEFAULT 'Glore Aesthetic Clinic',
        read_time VARCHAR(40) NOT NULL DEFAULT '4 min read',
        published_date VARCHAR(60) NOT NULL,
        faqs_json LONGTEXT NULL,
        seo_title VARCHAR(255) NULL,
        seo_description TEXT NULL,
        og_title VARCHAR(255) NULL,
        og_description TEXT NULL,
        og_image VARCHAR(500) NULL,
        canonical_url VARCHAR(500) NULL,
        robots VARCHAR(80) NOT NULL DEFAULT 'index, follow',
        json_ld LONGTEXT NULL,
        status ENUM('published', 'draft') NOT NULL DEFAULT 'published',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_blog_status_created (status, created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS page_seo (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        page_path VARCHAR(220) NOT NULL UNIQUE,
        page_label VARCHAR(150) NOT NULL,
        seo_title VARCHAR(255) NOT NULL,
        seo_description TEXT NOT NULL,
        keywords TEXT NULL,
        robots VARCHAR(80) NOT NULL DEFAULT 'index, follow',
        canonical_url VARCHAR(500) NULL,
        og_title VARCHAR(255) NULL,
        og_description TEXT NULL,
        og_image VARCHAR(500) NULL,
        twitter_title VARCHAR(255) NULL,
        twitter_description TEXT NULL,
        twitter_image VARCHAR(500) NULL,
        json_ld LONGTEXT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS site_settings (
        setting_key VARCHAR(100) NOT NULL PRIMARY KEY,
        setting_value LONGTEXT NOT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS faqs (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        question VARCHAR(500) NOT NULL,
        answer TEXT NOT NULL,
        page_placement ENUM('home', 'about-us', 'both') NOT NULL DEFAULT 'home',
        sort_order INT NOT NULL DEFAULT 0,
        status ENUM('published', 'draft') NOT NULL DEFAULT 'published',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_faqs_placement_status_order (page_placement, status, sort_order, id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Seed services
    for (const svc of SERVICES) {
      await pool.query(
        `INSERT INTO services (id, slug, category, name, price, duration_minutes, description, image)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           slug = VALUES(slug),
           category = VALUES(category),
           name = VALUES(name),
           price = VALUES(price),
           duration_minutes = VALUES(duration_minutes),
           description = VALUES(description),
           image = VALUES(image)`,
        [
          svc.id,
          svc.slug,
          svc.category,
          svc.name,
          svc.price,
          svc.duration,
          svc.shortDescription,
          svc.image,
        ]
      );
    }

    // Seed default blog posts only if table is empty so deletions/edits persist
    const [blogCountRows] = await pool.query<RowDataPacket[]>(
      'SELECT COUNT(*) AS cnt FROM blog_posts'
    );
    if (Number(blogCountRows[0]?.cnt || 0) === 0) {
      for (const post of BLOG_POSTS) {
        await pool.query(
          `INSERT IGNORE INTO blog_posts (
            slug, title, category, excerpt, content_html, featured_image, author,
            read_time, published_date, faqs_json, seo_title, seo_description,
            og_title, og_description, og_image, canonical_url, robots, json_ld, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published')`,
          [
            post.slug,
            post.title,
            post.category || 'Skin Care',
            post.excerpt,
            post.contentHtml,
            post.image,
            post.author,
            post.readTime,
            post.dateLong,
            JSON.stringify(post.faqs || []),
            post.seo.title,
            post.seo.description,
            post.seo.ogTitle || post.seo.title,
            post.seo.ogDescription || post.seo.description,
            post.seo.ogImage || post.image,
            `${SITE_URL}/blog/${post.slug}`,
            'index, follow',
            post.seo.jsonLd?.length ? JSON.stringify(post.seo.jsonLd[0]) : null,
          ]
        );
      }
    }

    // Heal legacy broken img.magnific.com blog image paths in existing databases
    const legacyBlogImageFixes: Array<[string, string]> = [
      [
        'why-are-collagen-supplements-popular',
        '/assets/uploads/blog/collagen-supplements.jpg',
      ],
      [
        'what-is-polynucleotide-treatment-and-its-benefits',
        '/assets/uploads/blog/polynucleotide-treatment.jpg',
      ],
    ];
    for (const [slug, localImage] of legacyBlogImageFixes) {
      await pool.query(
        `UPDATE blog_posts
         SET featured_image = CASE
               WHEN featured_image LIKE '%img.magnific.com%' THEN ?
               ELSE featured_image
             END,
             og_image = CASE
               WHEN og_image LIKE '%img.magnific.com%' THEN ?
               ELSE og_image
             END
         WHERE slug = ?
           AND (featured_image LIKE '%img.magnific.com%' OR og_image LIKE '%img.magnific.com%')`,
        [localImage, localImage, slug]
      );
    }

    // Seed default page SEO rows (INSERT IGNORE preserves admin edits)
    for (const row of DEFAULT_PAGE_SEO_SEED) {
      await pool.query(
        `INSERT IGNORE INTO page_seo (
          page_path, page_label, seo_title, seo_description, robots,
          canonical_url, og_title, og_description, og_image
        ) VALUES (?, ?, ?, ?, 'index, follow', ?, ?, ?, ?)`,
        [
          row.pagePath,
          row.pageLabel,
          row.seoTitle,
          row.seoDescription,
          `${SITE_URL}${row.pagePath === '/' ? '/' : row.pagePath}`,
          row.seoTitle,
          row.seoDescription,
          row.ogImage,
        ]
      );
    }

    // Ensure global script and email notification setting keys exist
    await pool.query(
      `INSERT IGNORE INTO site_settings (setting_key, setting_value)
       VALUES
         ('global_header_scripts', ''),
         ('global_footer_scripts', ''),
         ('notification_to_emails', ''),
         ('notification_cc_emails', ''),
         ('notification_bcc_emails', '')`
    );

    // Seed default FAQs only if table is empty so deletions/edits persist
    const [faqCountRows] = await pool.query<RowDataPacket[]>(
      'SELECT COUNT(*) AS cnt FROM faqs'
    );
    if (Number(faqCountRows[0]?.cnt || 0) === 0) {
      let order = 1;
      for (const item of HOME_DATA.faqs) {
        await pool.query(
          `INSERT INTO faqs (question, answer, page_placement, sort_order, status)
           VALUES (?, ?, 'home', ?, 'published')`,
          [item.question, item.answer, order++]
        );
      }
      order = 1;
      for (const item of ABOUT_DATA.faqs) {
        await pool.query(
          `INSERT INTO faqs (question, answer, page_placement, sort_order, status)
           VALUES (?, ?, 'about-us', ?, 'published')`,
          [item.question, item.answer, order++]
        );
      }
    }
  })().catch((err) => {
    globalThis.__gloreSchemaReady = undefined;
    throw err;
  });

  return globalThis.__gloreSchemaReady;
}

/* ─── Contact & Booking Helpers ──────────────────────────────────────────────── */

export async function saveContactMessage({
  name,
  email,
  phone,
  message,
  source = 'contact-page',
}: {
  name: string;
  email: string;
  phone: string;
  message: string;
  source?: string;
}): Promise<number> {
  await ensureDatabaseReady();
  const pool = getPool();
  const [result] = await pool.query<ResultSetHeader>(
    `INSERT INTO contact_messages (name, email, phone, message, source) VALUES (?, ?, ?, ?, ?)`,
    [name, email, phone || null, message, source]
  );
  return result.insertId;
}

export async function getBookedTimesForDate(date: string): Promise<string[]> {
  await ensureDatabaseReady();
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT appointment_time FROM bookings WHERE appointment_date = ? AND status <> 'cancelled'`,
    [date]
  );
  return rows.map((row) => String(row.appointment_time));
}

export interface BookingServiceLine {
  serviceId: number | null;
  serviceName: string;
  price: number;
  durationMinutes: number;
}

export async function createBookingRecord({
  referenceCode,
  customerName,
  customerEmail,
  customerPhone,
  appointmentDate,
  appointmentTime,
  totalPrice,
  totalDuration,
  notes,
  source,
  services,
}: {
  referenceCode: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  appointmentDate: string;
  appointmentTime: string;
  totalPrice: number;
  totalDuration: number;
  notes: string;
  source: 'modal' | 'page';
  services: BookingServiceLine[];
}): Promise<{ bookingId: number; conflict: boolean }> {
  await ensureDatabaseReady();
  const pool = getPool();
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [existing] = await conn.query<RowDataPacket[]>(
      `SELECT id FROM bookings WHERE appointment_date = ? AND appointment_time = ? AND status <> 'cancelled' FOR UPDATE`,
      [appointmentDate, appointmentTime]
    );

    if (existing.length > 0) {
      await conn.rollback();
      return { bookingId: 0, conflict: true };
    }

    const [bookingRes] = await conn.query<ResultSetHeader>(
      `INSERT INTO bookings (
        reference_code, customer_name, customer_email, customer_phone,
        appointment_date, appointment_time, total_price, total_duration,
        notes, status, source
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`,
      [
        referenceCode,
        customerName,
        customerEmail,
        customerPhone || null,
        appointmentDate,
        appointmentTime,
        totalPrice,
        totalDuration,
        notes || null,
        source,
      ]
    );

    const bookingId = bookingRes.insertId;

    for (const item of services) {
      await conn.query(
        `INSERT INTO booking_services (booking_id, service_id, service_name, price, duration_minutes)
         VALUES (?, ?, ?, ?, ?)`,
        [bookingId, item.serviceId, item.serviceName, item.price, item.durationMinutes]
      );
    }

    await conn.commit();
    return { bookingId, conflict: false };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

/* ─── Blog CRUD Helpers ──────────────────────────────────────────────────────── */

export interface DbBlogRecord extends BlogPost {
  id: number;
  status: 'published' | 'draft';
  canonicalUrl: string;
  robots: string;
  rawJsonLd: string;
}

function mapBlogRow(row: RowDataPacket): DbBlogRecord {
  let faqs: BlogFaq[] = [];
  if (row.faqs_json) {
    try {
      const parsed = JSON.parse(String(row.faqs_json));
      if (Array.isArray(parsed)) faqs = parsed;
    } catch {
      faqs = [];
    }
  }

  let jsonLdList: Record<string, unknown>[] = [];
  const rawJsonLd = row.json_ld ? String(row.json_ld) : '';
  if (rawJsonLd.trim()) {
    try {
      const parsed = JSON.parse(rawJsonLd);
      jsonLdList = Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      jsonLdList = [];
    }
  }

  const publishedDate = String(row.published_date || '');
  const shortDate = publishedDate.replace(
    /^(January|February|March|April|May|June|July|August|September|October|November|December)/,
    (m) => m.slice(0, 3)
  );

  return {
    id: Number(row.id),
    slug: String(row.slug),
    category: String(row.category || ''),
    title: String(row.title),
    excerpt: String(row.excerpt || ''),
    dateShort: shortDate,
    dateLong: publishedDate,
    readTime: String(row.read_time || ''),
    author: String(row.author || 'Glore Aesthetic Clinic'),
    image: String(row.featured_image || ''),
    contentHtml: String(row.content_html || ''),
    faqs,
    relatedSlugs: [],
    status: row.status === 'draft' ? 'draft' : 'published',
    canonicalUrl: String(row.canonical_url || ''),
    robots: String(row.robots || 'index, follow'),
    rawJsonLd,
    seo: {
      title: String(row.seo_title || row.title),
      description: String(row.seo_description || row.excerpt || ''),
      ogTitle: String(row.og_title || row.seo_title || row.title),
      ogDescription: String(row.og_description || row.seo_description || row.excerpt || ''),
      ogImage: String(row.og_image || row.featured_image || BUSINESS_INFO.defaultOgImage),
      jsonLd: jsonLdList,
    },
  };
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function normalizePagination(rawPage?: number, rawLimit?: number) {
  const limit = Math.min(100, Math.max(1, Number(rawLimit) || 10));
  const page = Math.max(1, Number(rawPage) || 1);
  return { page, limit, offset: (page - 1) * limit };
}

export async function listDbBlogs({ includeDrafts = false } = {}): Promise<DbBlogRecord[]> {
  await ensureDatabaseReady();
  const pool = getPool();
  const sql = includeDrafts
    ? `SELECT * FROM blog_posts ORDER BY id DESC`
    : `SELECT * FROM blog_posts WHERE status = 'published' ORDER BY id DESC`;
  const [rows] = await pool.query<RowDataPacket[]>(sql);
  return rows.map(mapBlogRow);
}

export async function listDbBlogsPaginated({
  page = 1,
  limit = 10,
  search = '',
  status = 'all',
}: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
} = {}): Promise<PaginatedResult<DbBlogRecord>> {
  await ensureDatabaseReady();
  const pool = getPool();
  const pg = normalizePagination(page, limit);

  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (status === 'published' || status === 'draft') {
    conditions.push('status = ?');
    params.push(status);
  }
  if (search.trim()) {
    const like = `%${search.trim()}%`;
    conditions.push('(title LIKE ? OR category LIKE ? OR slug LIKE ?)');
    params.push(like, like, like);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const [countRows] = await pool.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS cnt FROM blog_posts ${where}`,
    params
  );
  const total = Number(countRows[0]?.cnt || 0);
  const totalPages = Math.max(1, Math.ceil(total / pg.limit));
  const safePage = Math.min(pg.page, totalPages);
  const safeOffset = (safePage - 1) * pg.limit;

  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT * FROM blog_posts ${where} ORDER BY id DESC LIMIT ? OFFSET ?`,
    [...params, pg.limit, safeOffset]
  );

  return {
    items: rows.map(mapBlogRow),
    total,
    page: safePage,
    limit: pg.limit,
    totalPages,
  };
}

export async function getDbBlogBySlug(
  slug: string,
  { includeDrafts = false } = {}
): Promise<DbBlogRecord | null> {
  await ensureDatabaseReady();
  const pool = getPool();
  const sql = includeDrafts
    ? `SELECT * FROM blog_posts WHERE slug = ? LIMIT 1`
    : `SELECT * FROM blog_posts WHERE slug = ? AND status = 'published' LIMIT 1`;
  const [rows] = await pool.query<RowDataPacket[]>(sql, [slug]);
  if (!rows.length) return null;
  return mapBlogRow(rows[0]);
}

export async function upsertDbBlog(input: {
  id?: number;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  contentHtml: string;
  featuredImage: string;
  author: string;
  readTime: string;
  publishedDate: string;
  faqs: BlogFaq[];
  seoTitle: string;
  seoDescription: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  canonicalUrl: string;
  robots: string;
  jsonLd: string;
  status: 'published' | 'draft';
}): Promise<number> {
  await ensureDatabaseReady();
  const pool = getPool();

  if (input.id) {
    await pool.query(
      `UPDATE blog_posts SET
        slug = ?, title = ?, category = ?, excerpt = ?, content_html = ?,
        featured_image = ?, author = ?, read_time = ?, published_date = ?,
        faqs_json = ?, seo_title = ?, seo_description = ?, og_title = ?,
        og_description = ?, og_image = ?, canonical_url = ?, robots = ?,
        json_ld = ?, status = ?
      WHERE id = ?`,
      [
        input.slug,
        input.title,
        input.category,
        input.excerpt,
        input.contentHtml,
        input.featuredImage,
        input.author,
        input.readTime,
        input.publishedDate,
        JSON.stringify(input.faqs || []),
        input.seoTitle,
        input.seoDescription,
        input.ogTitle,
        input.ogDescription,
        input.ogImage,
        input.canonicalUrl,
        input.robots,
        input.jsonLd || null,
        input.status,
        input.id,
      ]
    );
    return input.id;
  }

  const [res] = await pool.query<ResultSetHeader>(
    `INSERT INTO blog_posts (
      slug, title, category, excerpt, content_html, featured_image, author,
      read_time, published_date, faqs_json, seo_title, seo_description,
      og_title, og_description, og_image, canonical_url, robots, json_ld, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.slug,
      input.title,
      input.category,
      input.excerpt,
      input.contentHtml,
      input.featuredImage,
      input.author,
      input.readTime,
      input.publishedDate,
      JSON.stringify(input.faqs || []),
      input.seoTitle,
      input.seoDescription,
      input.ogTitle,
      input.ogDescription,
      input.ogImage,
      input.canonicalUrl,
      input.robots,
      input.jsonLd || null,
      input.status,
    ]
  );
  return res.insertId;
}

export async function deleteDbBlog(id: number): Promise<void> {
  await ensureDatabaseReady();
  const pool = getPool();
  await pool.query(`DELETE FROM blog_posts WHERE id = ?`, [id]);
}

/* ─── Page SEO CRUD Helpers ──────────────────────────────────────────────────── */

export interface PageSeoRecord {
  id?: number;
  pagePath: string;
  pageLabel: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string;
  robots: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  twitterTitle: string;
  twitterDescription: string;
  twitterImage: string;
  jsonLd: string;
}

function mapPageSeoRow(row: RowDataPacket): PageSeoRecord {
  return {
    id: Number(row.id),
    pagePath: String(row.page_path),
    pageLabel: String(row.page_label),
    seoTitle: String(row.seo_title || ''),
    seoDescription: String(row.seo_description || ''),
    keywords: String(row.keywords || ''),
    robots: String(row.robots || 'index, follow'),
    canonicalUrl: String(row.canonical_url || ''),
    ogTitle: String(row.og_title || ''),
    ogDescription: String(row.og_description || ''),
    ogImage: String(row.og_image || ''),
    twitterTitle: String(row.twitter_title || ''),
    twitterDescription: String(row.twitter_description || ''),
    twitterImage: String(row.twitter_image || ''),
    jsonLd: String(row.json_ld || ''),
  };
}

export async function listPageSeo(): Promise<PageSeoRecord[]> {
  await ensureDatabaseReady();
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT * FROM page_seo ORDER BY id ASC`
  );
  return rows.map(mapPageSeoRow);
}

export async function listPageSeoPaginated({
  page = 1,
  limit = 10,
  search = '',
}: {
  page?: number;
  limit?: number;
  search?: string;
} = {}): Promise<PaginatedResult<PageSeoRecord>> {
  await ensureDatabaseReady();
  const pool = getPool();
  const pg = normalizePagination(page, limit);

  const conditions: string[] = [];
  const params: (string | number)[] = [];
  if (search.trim()) {
    const like = `%${search.trim()}%`;
    conditions.push('(page_label LIKE ? OR page_path LIKE ? OR seo_title LIKE ?)');
    params.push(like, like, like);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const [countRows] = await pool.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS cnt FROM page_seo ${where}`,
    params
  );
  const total = Number(countRows[0]?.cnt || 0);
  const totalPages = Math.max(1, Math.ceil(total / pg.limit));
  const safePage = Math.min(pg.page, totalPages);
  const safeOffset = (safePage - 1) * pg.limit;

  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT * FROM page_seo ${where} ORDER BY id ASC LIMIT ? OFFSET ?`,
    [...params, pg.limit, safeOffset]
  );

  return {
    items: rows.map(mapPageSeoRow),
    total,
    page: safePage,
    limit: pg.limit,
    totalPages,
  };
}

export async function getPageSeoByPath(pagePath: string): Promise<PageSeoRecord | null> {
  await ensureDatabaseReady();
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT * FROM page_seo WHERE page_path = ? LIMIT 1`,
    [pagePath]
  );
  if (!rows.length) return null;
  return mapPageSeoRow(rows[0]);
}

export async function upsertPageSeo(input: PageSeoRecord): Promise<void> {
  await ensureDatabaseReady();
  const pool = getPool();
  await pool.query(
    `INSERT INTO page_seo (
      page_path, page_label, seo_title, seo_description, keywords, robots,
      canonical_url, og_title, og_description, og_image,
      twitter_title, twitter_description, twitter_image, json_ld
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      page_label = VALUES(page_label),
      seo_title = VALUES(seo_title),
      seo_description = VALUES(seo_description),
      keywords = VALUES(keywords),
      robots = VALUES(robots),
      canonical_url = VALUES(canonical_url),
      og_title = VALUES(og_title),
      og_description = VALUES(og_description),
      og_image = VALUES(og_image),
      twitter_title = VALUES(twitter_title),
      twitter_description = VALUES(twitter_description),
      twitter_image = VALUES(twitter_image),
      json_ld = VALUES(json_ld)`,
    [
      input.pagePath,
      input.pageLabel || input.pagePath,
      input.seoTitle,
      input.seoDescription,
      input.keywords || null,
      input.robots || 'index, follow',
      input.canonicalUrl || null,
      input.ogTitle || null,
      input.ogDescription || null,
      input.ogImage || null,
      input.twitterTitle || null,
      input.twitterDescription || null,
      input.twitterImage || null,
      input.jsonLd || null,
    ]
  );
}

export async function deletePageSeo(id: number): Promise<void> {
  await ensureDatabaseReady();
  const pool = getPool();
  await pool.query(`DELETE FROM page_seo WHERE id = ?`, [id]);
}

export interface GlobalScriptsSettings {
  headerScripts: string;
  footerScripts: string;
}

export async function getSiteGlobalScripts(): Promise<GlobalScriptsSettings> {
  if (!isDbConfigured()) {
    return { headerScripts: '', footerScripts: '' };
  }
  await ensureDatabaseReady();
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN ('global_header_scripts', 'global_footer_scripts')`
  );
  const map = new Map(rows.map((r) => [String(r.setting_key), String(r.setting_value || '')]));
  return {
    headerScripts: map.get('global_header_scripts') || '',
    footerScripts: map.get('global_footer_scripts') || '',
  };
}

export async function saveSiteGlobalScripts(settings: GlobalScriptsSettings): Promise<void> {
  await ensureDatabaseReady();
  const pool = getPool();
  await pool.query(
    `INSERT INTO site_settings (setting_key, setting_value)
     VALUES ('global_header_scripts', ?), ('global_footer_scripts', ?)
     ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
    [settings.headerScripts, settings.footerScripts]
  );
}

export interface EmailNotificationSettings {
  toEmails: string;
  ccEmails: string;
  bccEmails: string;
}

export async function getEmailNotificationSettings(): Promise<EmailNotificationSettings> {
  if (!isDbConfigured()) {
    return { toEmails: '', ccEmails: '', bccEmails: '' };
  }
  await ensureDatabaseReady();
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT setting_key, setting_value FROM site_settings
     WHERE setting_key IN ('notification_to_emails', 'notification_cc_emails', 'notification_bcc_emails')`
  );
  const map = new Map(rows.map((r) => [String(r.setting_key), String(r.setting_value || '')]));
  return {
    toEmails: map.get('notification_to_emails') || '',
    ccEmails: map.get('notification_cc_emails') || '',
    bccEmails: map.get('notification_bcc_emails') || '',
  };
}

export async function saveEmailNotificationSettings(
  settings: EmailNotificationSettings
): Promise<void> {
  await ensureDatabaseReady();
  const pool = getPool();
  await pool.query(
    `INSERT INTO site_settings (setting_key, setting_value)
     VALUES
       ('notification_to_emails', ?),
       ('notification_cc_emails', ?),
       ('notification_bcc_emails', ?)
     ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
    [settings.toEmails, settings.ccEmails, settings.bccEmails]
  );
}

export interface AdminBookingRow {
  id: number;
  referenceCode: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  appointmentDate: string;
  appointmentTime: string;
  totalPrice: number;
  totalDuration: number;
  notes: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  source: string;
  services: string;
  serviceIds: number[];
  createdAt: string;
}

export async function listAdminBookingsPaginated({
  page = 1,
  limit = 10,
  status = 'all',
  search = '',
}: {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
} = {}): Promise<PaginatedResult<AdminBookingRow>> {
  await ensureDatabaseReady();
  const pool = getPool();
  const pg = normalizePagination(page, limit);

  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (status === 'pending' || status === 'confirmed' || status === 'cancelled') {
    conditions.push('b.status = ?');
    params.push(status);
  }
  if (search.trim()) {
    const like = `%${search.trim()}%`;
    conditions.push(
      '(b.reference_code LIKE ? OR b.customer_name LIKE ? OR b.customer_email LIKE ? OR b.customer_phone LIKE ?)'
    );
    params.push(like, like, like, like);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const [countRows] = await pool.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS cnt FROM bookings b ${where}`,
    params
  );
  const total = Number(countRows[0]?.cnt || 0);
  const totalPages = Math.max(1, Math.ceil(total / pg.limit));
  const safePage = Math.min(pg.page, totalPages);
  const safeOffset = (safePage - 1) * pg.limit;

  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT b.*,
      GROUP_CONCAT(bs.service_name SEPARATOR ', ') AS services_list,
      GROUP_CONCAT(bs.service_id SEPARATOR ',') AS service_ids_list
    FROM bookings b
    LEFT JOIN booking_services bs ON bs.booking_id = b.id
    ${where}
    GROUP BY b.id
    ORDER BY b.created_at DESC
    LIMIT ? OFFSET ?`,
    [...params, pg.limit, safeOffset]
  );

  return {
    items: rows.map((r) => ({
      id: Number(r.id),
      referenceCode: String(r.reference_code),
      customerName: String(r.customer_name),
      customerEmail: String(r.customer_email),
      customerPhone: String(r.customer_phone || ''),
      appointmentDate:
        r.appointment_date instanceof Date
          ? r.appointment_date.toISOString().split('T')[0]
          : String(r.appointment_date),
      appointmentTime: String(r.appointment_time),
      totalPrice: Number(r.total_price || 0),
      totalDuration: Number(r.total_duration || 60),
      notes: String(r.notes || ''),
      status: (r.status as 'pending' | 'confirmed' | 'cancelled') || 'pending',
      source: String(r.source || 'modal'),
      services: String(r.services_list || ''),
      serviceIds: r.service_ids_list
        ? String(r.service_ids_list)
            .split(',')
            .map(Number)
            .filter(Boolean)
        : [],
      createdAt:
        r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at || ''),
    })),
    total,
    page: safePage,
    limit: pg.limit,
    totalPages,
  };
}

export async function updateBookingStatus(
  id: number,
  status: 'pending' | 'confirmed' | 'cancelled'
): Promise<void> {
  await ensureDatabaseReady();
  const pool = getPool();
  await pool.query(`UPDATE bookings SET status = ? WHERE id = ?`, [status, id]);
}

export async function adminUpdateBooking({
  id,
  customerName,
  customerEmail,
  customerPhone,
  appointmentDate,
  appointmentTime,
  totalPrice,
  totalDuration,
  notes,
  status,
  services,
}: {
  id: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  appointmentDate: string;
  appointmentTime: string;
  totalPrice: number;
  totalDuration: number;
  notes: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  services: BookingServiceLine[];
}): Promise<void> {
  await ensureDatabaseReady();
  const pool = getPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query(
      `UPDATE bookings SET
        customer_name = ?, customer_email = ?, customer_phone = ?,
        appointment_date = ?, appointment_time = ?, total_price = ?,
        total_duration = ?, notes = ?, status = ?
      WHERE id = ?`,
      [
        customerName,
        customerEmail,
        customerPhone || null,
        appointmentDate,
        appointmentTime,
        totalPrice,
        totalDuration,
        notes || null,
        status,
        id,
      ]
    );
    await conn.query(`DELETE FROM booking_services WHERE booking_id = ?`, [id]);
    for (const item of services) {
      await conn.query(
        `INSERT INTO booking_services (booking_id, service_id, service_name, price, duration_minutes)
         VALUES (?, ?, ?, ?, ?)`,
        [id, item.serviceId, item.serviceName, item.price, item.durationMinutes]
      );
    }
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function adminDeleteBooking(id: number): Promise<void> {
  await ensureDatabaseReady();
  const pool = getPool();
  await pool.query(`DELETE FROM bookings WHERE id = ?`, [id]);
}

export interface AdminContactRow {
  id: number;
  name: string;
  email: string;
  phone: string;
  message: string;
  source: string;
  createdAt: string;
}

export async function listAdminContactsPaginated({
  page = 1,
  limit = 10,
  search = '',
}: {
  page?: number;
  limit?: number;
  search?: string;
} = {}): Promise<PaginatedResult<AdminContactRow>> {
  await ensureDatabaseReady();
  const pool = getPool();
  const pg = normalizePagination(page, limit);

  const conditions: string[] = [];
  const params: (string | number)[] = [];
  if (search.trim()) {
    const like = `%${search.trim()}%`;
    conditions.push('(name LIKE ? OR email LIKE ? OR phone LIKE ? OR message LIKE ?)');
    params.push(like, like, like, like);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const [countRows] = await pool.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS cnt FROM contact_messages ${where}`,
    params
  );
  const total = Number(countRows[0]?.cnt || 0);
  const totalPages = Math.max(1, Math.ceil(total / pg.limit));
  const safePage = Math.min(pg.page, totalPages);
  const safeOffset = (safePage - 1) * pg.limit;

  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT * FROM contact_messages ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
    [...params, pg.limit, safeOffset]
  );

  return {
    items: rows.map((r) => ({
      id: Number(r.id),
      name: String(r.name),
      email: String(r.email),
      phone: String(r.phone || ''),
      message: String(r.message),
      source: String(r.source || 'contact-page'),
      createdAt:
        r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at || ''),
    })),
    total,
    page: safePage,
    limit: pg.limit,
    totalPages,
  };
}

export async function adminUpdateContact({
  id,
  name,
  email,
  phone,
  message,
  source,
}: {
  id: number;
  name: string;
  email: string;
  phone: string;
  message: string;
  source: string;
}): Promise<void> {
  await ensureDatabaseReady();
  const pool = getPool();
  await pool.query(
    `UPDATE contact_messages SET name = ?, email = ?, phone = ?, message = ?, source = ? WHERE id = ?`,
    [name, email, phone || null, message, source || 'contact-page', id]
  );
}

export async function adminDeleteContact(id: number): Promise<void> {
  await ensureDatabaseReady();
  const pool = getPool();
  await pool.query(`DELETE FROM contact_messages WHERE id = ?`, [id]);
}

export interface AdminDashboardStats {
  blogsTotal: number;
  blogsPublished: number;
  seoPagesTotal: number;
  bookingsTotal: number;
  bookingsPending: number;
  contactsTotal: number;
  faqsTotal: number;
  faqsPublished: number;
}

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  await ensureDatabaseReady();
  const pool = getPool();
  const [[blogs]] = await pool.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS total, SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) AS published FROM blog_posts`
  );
  const [[seo]] = await pool.query<RowDataPacket[]>(`SELECT COUNT(*) AS total FROM page_seo`);
  const [[bookings]] = await pool.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS total, SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending FROM bookings`
  );
  const [[contacts]] = await pool.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS total FROM contact_messages`
  );
  const [[faqs]] = await pool.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS total, SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) AS published FROM faqs`
  );

  return {
    blogsTotal: Number(blogs?.total || 0),
    blogsPublished: Number(blogs?.published || 0),
    seoPagesTotal: Number(seo?.total || 0),
    bookingsTotal: Number(bookings?.total || 0),
    bookingsPending: Number(bookings?.pending || 0),
    contactsTotal: Number(contacts?.total || 0),
    faqsTotal: Number(faqs?.total || 0),
    faqsPublished: Number(faqs?.published || 0),
  };
}

/* ─── FAQs CRUD Helpers ──────────────────────────────────────────────────────── */

export type FaqPlacement = 'home' | 'about-us' | 'both';

export interface DbFaqRecord {
  id: number;
  question: string;
  answer: string;
  pagePlacement: FaqPlacement;
  sortOrder: number;
  status: 'published' | 'draft';
  createdAt: string;
  updatedAt: string;
}

function mapFaqRow(row: RowDataPacket): DbFaqRecord {
  const placement = String(row.page_placement || 'home');
  return {
    id: Number(row.id),
    question: String(row.question || ''),
    answer: String(row.answer || ''),
    pagePlacement:
      placement === 'about-us' || placement === 'both' ? placement : 'home',
    sortOrder: Number(row.sort_order || 0),
    status: row.status === 'draft' ? 'draft' : 'published',
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at || ''),
    updatedAt:
      row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at || ''),
  };
}

export async function listPublicFaqs(
  placement: 'home' | 'about-us'
): Promise<Array<{ id: number; question: string; answer: string }>> {
  await ensureDatabaseReady();
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT id, question, answer
     FROM faqs
     WHERE status = 'published' AND (page_placement = ? OR page_placement = 'both')
     ORDER BY sort_order ASC, id ASC`,
    [placement]
  );
  return rows.map((r) => ({
    id: Number(r.id),
    question: String(r.question || ''),
    answer: String(r.answer || ''),
  }));
}

export async function listAdminFaqsPaginated({
  page = 1,
  limit = 10,
  search = '',
  placement = 'all',
  status = 'all',
}: {
  page?: number;
  limit?: number;
  search?: string;
  placement?: string;
  status?: string;
} = {}): Promise<PaginatedResult<DbFaqRecord>> {
  await ensureDatabaseReady();
  const pool = getPool();
  const pg = normalizePagination(page, limit);

  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (placement === 'home' || placement === 'about-us' || placement === 'both') {
    conditions.push('page_placement = ?');
    params.push(placement);
  }
  if (status === 'published' || status === 'draft') {
    conditions.push('status = ?');
    params.push(status);
  }
  if (search.trim()) {
    const like = `%${search.trim()}%`;
    conditions.push('(question LIKE ? OR answer LIKE ?)');
    params.push(like, like);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const [countRows] = await pool.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS cnt FROM faqs ${where}`,
    params
  );
  const total = Number(countRows[0]?.cnt || 0);
  const totalPages = Math.max(1, Math.ceil(total / pg.limit));
  const safePage = Math.min(pg.page, totalPages);
  const safeOffset = (safePage - 1) * pg.limit;

  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT * FROM faqs ${where}
     ORDER BY page_placement ASC, sort_order ASC, id ASC
     LIMIT ? OFFSET ?`,
    [...params, pg.limit, safeOffset]
  );

  return {
    items: rows.map(mapFaqRow),
    total,
    page: safePage,
    limit: pg.limit,
    totalPages,
  };
}

export async function upsertDbFaq(input: {
  id?: number;
  question: string;
  answer: string;
  pagePlacement: FaqPlacement;
  sortOrder: number;
  status: 'published' | 'draft';
}): Promise<number> {
  await ensureDatabaseReady();
  const pool = getPool();

  if (input.id) {
    await pool.query(
      `UPDATE faqs
       SET question = ?, answer = ?, page_placement = ?, sort_order = ?, status = ?
       WHERE id = ?`,
      [
        input.question,
        input.answer,
        input.pagePlacement,
        input.sortOrder,
        input.status,
        input.id,
      ]
    );
    return input.id;
  }

  const [res] = await pool.query<ResultSetHeader>(
    `INSERT INTO faqs (question, answer, page_placement, sort_order, status)
     VALUES (?, ?, ?, ?, ?)`,
    [
      input.question,
      input.answer,
      input.pagePlacement,
      input.sortOrder,
      input.status,
    ]
  );
  return res.insertId;
}

export async function deleteDbFaq(id: number): Promise<void> {
  await ensureDatabaseReady();
  const pool = getPool();
  await pool.query(`DELETE FROM faqs WHERE id = ?`, [id]);
}
